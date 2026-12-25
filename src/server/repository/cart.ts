import "server-only";
import { atomic, type AddStatement } from "./atomic";
import { and, asc, eq, inArray, isNull, ne } from "drizzle-orm";
import { getDb, type Database } from "@/server/db";
import {
  cartBoxes,
  cartItems,
  carts,
  orderBoxes,
  orderItems,
  products,
  skus,
} from "@/server/db/schema";
import {
  arrivalProblem,
  BOX_LIMIT,
  boxPrice,
  defaultGiftSettings,
  koreaToday,
  stockDemand,
  type CartBoxInput,
  type GiftPieceView,
} from "@/lib/commerce";
import {
  ensure,
  shopSettings,
  stamp,
  updated,
  type Executor,
} from "./commerce-support";
import {
  checkArrival,
  checkBox,
  checkStock,
  find as findGift,
  sellable,
} from "./gift";
import { uuid } from "./id";

const parsePieces = (box: typeof cartBoxes.$inferSelect) => ({
  ...box,
  pieces: JSON.parse(box.pieces) as string[],
});

export async function find(customerId: string) {
  const db = await getDb();
  const [cart] = await db
    .select()
    .from(carts)
    .where(eq(carts.customerId, customerId));
  const items = cart
    ? await db
        .select({ item: cartItems, sku: skus, product: products })
        .from(cartItems)
        .innerJoin(skus, eq(skus.id, cartItems.skuId))
        .innerJoin(products, eq(products.id, skus.productId))
        .where(and(eq(cartItems.cartId, cart.id), isNull(cartItems.deletedAt)))
        .orderBy(asc(cartItems.createdAt))
    : [];
  const saved = cart
    ? (
        await db
          .select()
          .from(cartBoxes)
          .where(
            and(eq(cartBoxes.cartId, cart.id), isNull(cartBoxes.deletedAt)),
          )
          .orderBy(asc(cartBoxes.createdAt))
      ).map(parsePieces)
    : [];
  const ids = [...new Set(saved.flatMap((box) => [box.skuId, ...box.pieces]))];
  // 판매를 멈춘 과자도 이름과 가격은 보여 줘야 하므로 상태로 거르지 않는다.
  const parts = new Map(
    (ids.length
      ? await db
          .select({ sku: skus, product: products })
          .from(skus)
          .innerJoin(products, eq(products.id, skus.productId))
          .where(inArray(skus.id, ids))
      : []
    ).map((row) => [row.sku.id, row]),
  );
  const need = stockDemand(
    items.map(({ item }) => item),
    saved,
  );
  const boxes = saved.map((box) => {
    const base = parts.get(box.skuId)!;
    const pieces = box.pieces.map((id) => parts.get(id)!);
    return {
      ...box,
      base,
      pieces,
      unitPrice: boxPrice(
        base.sku.price,
        pieces.map((piece) => piece.sku.price),
      ),
      purchasable:
        base.sku.slots === pieces.length &&
        pieces.every((piece) => piece.product.boxImage) &&
        [base, ...pieces].every(
          (row) => isOnSale(row) && available(row.sku) >= need.get(row.sku.id)!,
        ),
    };
  });
  const settings = shopSettings();
  const subtotal =
    items.reduce((sum, r) => sum + r.sku.price * r.item.quantity, 0) +
    boxes.reduce((sum, box) => sum + box.unitPrice * box.quantity, 0);
  const shippingFee =
    items.length + boxes.length && subtotal < settings.freeShippingThreshold
      ? settings.shippingFee
      : 0;
  const arriveOn = cart?.arriveOn ?? null;
  return {
    items: items.map((row) => ({
      ...row,
      // 상자에 들어간 만큼은 낱개로 더 담을 수 없다.
      available:
        available(row.sku) - (need.get(row.sku.id)! - row.item.quantity),
      purchasable:
        isOnSale(row) &&
        row.sku.slots === 0 &&
        available(row.sku) >= need.get(row.sku.id)!,
    })),
    boxes,
    arriveOn,
    arriveProblem: arriveOn
      ? arrivalProblem(
          (await findGift(db)) ?? defaultGiftSettings(),
          arriveOn,
          koreaToday(),
        )
      : null,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
  };
}
type Row = {
  sku: typeof skus.$inferSelect;
  product: typeof products.$inferSelect;
};
const available = (sku: Row["sku"]) => sku.onHand - sku.reserved;
const isOnSale = ({ sku, product }: Row) =>
  !sku.deletedAt &&
  sku.active &&
  !product.deletedAt &&
  product.status === "active";

async function open(tx: Database, add: AddStatement, customerId: string) {
  const [existing] = await tx
    .select()
    .from(carts)
    .where(eq(carts.customerId, customerId));
  const cart = existing ?? {
    id: uuid(),
    customerId,
    arriveOn: null,
    ...stamp(),
  };
  if (!existing) add(tx.insert(carts).values(cart));
  return cart;
}
const itemsOf = (tx: Database, cartId: string, exceptSku = "") =>
  tx
    .select({ skuId: cartItems.skuId, quantity: cartItems.quantity })
    .from(cartItems)
    .where(
      and(
        eq(cartItems.cartId, cartId),
        isNull(cartItems.deletedAt),
        ne(cartItems.skuId, exceptSku),
      ),
    );
const boxesOf = async (tx: Database, cartId: string, exceptBox = "") =>
  (
    await tx
      .select()
      .from(cartBoxes)
      .where(
        and(
          eq(cartBoxes.cartId, cartId),
          isNull(cartBoxes.deletedAt),
          ne(cartBoxes.id, exceptBox),
        ),
      )
  ).map(parsePieces);

export async function setQuantity(
  customerId: string,
  skuId: string,
  quantity: number,
) {
  ensure(
    Number.isInteger(quantity) && quantity >= 0 && quantity <= 99,
    "수량을 확인해주세요.",
  );
  await atomic(async (tx, add) => {
    const cart = await open(tx, add, customerId);
    if (!quantity) {
      add(
        tx
          .update(cartItems)
          .set({ deletedAt: new Date(), ...updated() })
          .where(
            and(eq(cartItems.cartId, cart.id), eq(cartItems.skuId, skuId)),
          ),
      );
      return;
    }
    const rows = await sellable(tx, [skuId]);
    ensure(
      rows.get(skuId)!.sku.slots === 0,
      "선물 상자는 과자를 채워서 담아주세요.",
    );
    const need = stockDemand([{ skuId, quantity }], await boxesOf(tx, cart.id));
    checkStock(rows, new Map([[skuId, need.get(skuId)!]]));
    const [total] = await tx
      .select({ id: cartItems.id })
      .from(cartItems)
      .where(and(eq(cartItems.cartId, cart.id), eq(cartItems.skuId, skuId)));
    if (total)
      add(
        tx
          .update(cartItems)
          .set({ quantity, deletedAt: null, ...updated() })
          .where(eq(cartItems.id, total.id)),
      );
    else {
      ensure(
        (await itemsOf(tx, cart.id)).length < 50,
        "장바구니에는 최대 50개 SKU를 담을 수 있습니다.",
      );
      add(
        tx
          .insert(cartItems)
          .values({ id: uuid(), cartId: cart.id, skuId, quantity, ...stamp() }),
      );
    }
  });
}

/** 상자를 새로 담거나 고친다. 도착일은 한 번에 받는 주문 전체에 하나다. */
export async function saveBox(customerId: string, input: CartBoxInput) {
  await atomic(async (tx, add) => {
    await checkArrival(tx, input.arriveOn);
    const cart = await open(tx, add, customerId);
    const others = await boxesOf(tx, cart.id, input.id);
    ensure(
      others.length < BOX_LIMIT,
      `선물 상자는 한 번에 ${BOX_LIMIT}가지까지 담을 수 있어요.`,
    );
    const mine = new Set([input.skuId, ...input.pieces]);
    const rows = await sellable(tx, [...mine]);
    checkBox(rows, input);
    const need = stockDemand(await itemsOf(tx, cart.id), [...others, input]);
    checkStock(rows, new Map([...need].filter(([id]) => mine.has(id))));
    const data = {
      skuId: input.skuId,
      pieces: JSON.stringify(input.pieces),
      message: input.message,
      quantity: input.quantity,
    };
    if (input.id) {
      const [mineRow] = await tx
        .select({ id: cartBoxes.id })
        .from(cartBoxes)
        .where(
          and(
            eq(cartBoxes.id, input.id),
            eq(cartBoxes.cartId, cart.id),
            isNull(cartBoxes.deletedAt),
          ),
        );
      ensure(mineRow, "장바구니에서 상자를 찾을 수 없어요.", "NOT_FOUND");
      add(
        tx
          .update(cartBoxes)
          .set({ ...data, ...updated() })
          .where(eq(cartBoxes.id, input.id)),
      );
    } else
      add(
        tx
          .insert(cartBoxes)
          .values({ id: uuid(), cartId: cart.id, ...data, ...stamp() }),
      );
    add(
      tx
        .update(carts)
        .set({ arriveOn: input.arriveOn, ...updated() })
        .where(eq(carts.id, cart.id)),
    );
  });
}
export async function removeBox(customerId: string, boxId: string) {
  await atomic(async (tx, add) => {
    const cart = await open(tx, add, customerId);
    add(
      tx
        .update(cartBoxes)
        .set({ deletedAt: new Date(), ...updated() })
        .where(and(eq(cartBoxes.id, boxId), eq(cartBoxes.cartId, cart.id))),
    );
  });
}
export async function setArrival(customerId: string, date: string | null) {
  await atomic(async (tx, add) => {
    if (date) await checkArrival(tx, date);
    const cart = await open(tx, add, customerId);
    ensure(
      date || !(await boxesOf(tx, cart.id)).length,
      "선물 상자가 있으면 도착일이 필요해요.",
    );
    add(
      tx
        .update(carts)
        .set({ arriveOn: date, ...updated() })
        .where(eq(carts.id, cart.id)),
    );
  });
}
/**
 * Takes the lines of a paid order out of the customer's cart. Stage it in the batch that
 * approves the payment, so a failed or abandoned payment leaves the cart as it was.
 * Only the ordered quantity leaves: what the customer added while paying stays.
 * Pastries inside a box never touch the loose lines; a box leaves with its own row.
 */
export async function removeOrdered(
  tx: Executor,
  add: AddStatement,
  order: { id: string; customerId: string },
) {
  const [cart] = await tx
    .select()
    .from(carts)
    .where(eq(carts.customerId, order.customerId));
  if (!cart) return;
  const loose = await tx
    .select({ skuId: orderItems.skuId, quantity: orderItems.quantity })
    .from(orderItems)
    .where(and(eq(orderItems.orderId, order.id), isNull(orderItems.boxId)));
  const boxes = await tx
    .select()
    .from(orderBoxes)
    .where(eq(orderBoxes.orderId, order.id));
  const lines = await tx
    .select()
    .from(cartItems)
    .where(and(eq(cartItems.cartId, cart.id), isNull(cartItems.deletedAt)));
  const saved = await tx
    .select()
    .from(cartBoxes)
    .where(and(eq(cartBoxes.cartId, cart.id), isNull(cartBoxes.deletedAt)));
  let left = 0;
  const after = (quantity: number, bought: number) => {
    const rest = Math.max(0, quantity - bought);
    left += rest;
    return rest
      ? { quantity: rest, ...updated() }
      : { deletedAt: new Date(), ...updated() };
  };
  for (const line of lines) {
    const bought = loose
      .filter((item) => item.skuId === line.skuId)
      .reduce((sum, item) => sum + item.quantity, 0);
    const change = after(line.quantity, bought);
    if (bought)
      add(tx.update(cartItems).set(change).where(eq(cartItems.id, line.id)));
  }
  // 상자는 크기, 칸 순서, 카드 문구가 같은 것끼리 짝을 짓는다.
  const key = (skuId: string, pieces: string[], message: string) =>
    JSON.stringify([skuId, pieces, message]);
  const paid = new Map<string, number>();
  for (const box of boxes) {
    const pieces = (JSON.parse(box.pieces) as GiftPieceView[]).map(
      (piece) => piece.skuId,
    );
    const id = key(box.skuId, pieces, box.message);
    paid.set(id, (paid.get(id) ?? 0) + box.quantity);
  }
  for (const box of saved) {
    const id = key(box.skuId, JSON.parse(box.pieces) as string[], box.message);
    const bought = Math.min(box.quantity, paid.get(id) ?? 0);
    const change = after(box.quantity, bought);
    if (!bought) continue;
    paid.set(id, paid.get(id)! - bought);
    add(tx.update(cartBoxes).set(change).where(eq(cartBoxes.id, box.id)));
  }
  if (!left && cart.arriveOn)
    add(
      tx
        .update(carts)
        .set({ arriveOn: null, ...updated() })
        .where(eq(carts.id, cart.id)),
    );
}
