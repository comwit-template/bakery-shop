import {
  arrivalProblem,
  BOX_LIMIT,
  boxName,
  boxPrice,
  discountLines,
  formatMoney,
  koreaToday,
  orderLines,
  stockDemand,
  type CartBoxInput,
  type CartView,
  type OrderView,
} from "@/lib/commerce";
import type { CartAPI } from "@/services/app/api/cart";
import type { CustomerOrdersAPI } from "@/services/app/api/orders";
import type { UserAPI } from "@/services/app/api/user";
import { read, write } from "./browser";
import { sampleData } from "./catalog";
import { quoteSampleCoupon, spendSampleCoupon } from "./content";

const SHIPPING_FEE = 3000;
const FREE_SHIPPING_FROM = 50000;
const CART = "sample-shop:cart";
const ORDERS = "sample-shop:orders";

/** 로그인 없이 쓰는 견본 손님. 장바구니와 주문 화면이 로그인한 손님과 같은 길로 열린다. */
export const sampleUser: UserAPI = {
  getMe: async () => ({
    id: "sample-shopper",
    name: "견본 손님",
    email: "sample@example.com",
    emailVerified: true,
    createdAt: new Date(0),
    updatedAt: new Date(0),
  }),
};

type SavedBox = Omit<CartBoxInput, "arriveOn" | "id"> & { id: string };
type SavedCart = {
  quantities: Record<string, number>;
  boxes: SavedBox[];
  arriveOn: string | null;
};
const parts = new Map(
  sampleData.products.flatMap((product) =>
    product.skus.map((sku) => [sku.id, { sku, product }] as const),
  ),
);
/** 견본을 고쳐 없어진 상품은 담아 둔 장바구니에서도 뺀다. */
function readCart(): SavedCart {
  const saved = read<SavedCart>(CART, {
    quantities: {},
    boxes: [],
    arriveOn: null,
  });
  return {
    ...saved,
    quantities: Object.fromEntries(
      Object.entries(saved.quantities).filter(([id]) => parts.has(id)),
    ),
    boxes: saved.boxes.filter((box) =>
      [box.skuId, ...box.pieces].every((id) => parts.has(id)),
    ),
  };
}
const itemsOf = ({ quantities }: SavedCart) =>
  Object.entries(quantities).map(([skuId, quantity]) => ({ skuId, quantity }));

/** 쿠폰 할인을 나눌 줄. 상자에 든 과자도 한 줄씩 센다. */
export function sampleDiscountLines(cart = readCart()) {
  return discountLines(itemsOf(cart), cart.boxes, (skuId) => {
    const { sku, product } = parts.get(skuId)!;
    return { productId: product.id, price: sku.price };
  });
}

/** 서버의 장바구니와 같은 규칙으로 재고를 본다. 낱개와 상자를 합쳐서 센다. */
function checkStock(cart: SavedCart, skuIds: Iterable<string>) {
  const need = stockDemand(itemsOf(cart), cart.boxes);
  for (const id of new Set(skuIds)) {
    const { sku, product } = parts.get(id)!;
    if ((need.get(id) ?? 0) > sku.available)
      throw new Error(
        sku.available
          ? `${product.name}은(는) 모두 ${sku.available}개까지 담을 수 있어요.`
          : `${product.name}은(는) 지금 품절이에요.`,
      );
  }
}
function checkArrival(date: string) {
  const problem = arrivalProblem(sampleData.gift, date, koreaToday());
  if (problem) throw new Error(problem);
}

export const sampleCart: CartAPI = {
  async find(): Promise<CartView> {
    const cart = readCart();
    const need = stockDemand(itemsOf(cart), cart.boxes);
    const enough = (skuId: string) =>
      need.get(skuId)! <= parts.get(skuId)!.sku.available;
    const items: CartView["items"] = itemsOf(cart).map(
      ({ skuId, quantity }) => {
        const { sku, product } = parts.get(skuId)!;
        return {
          skuId,
          productId: product.id,
          image: product.images[0] ?? null,
          name: product.name,
          optionLabel: sku.optionLabel,
          quantity,
          available: sku.available - (need.get(skuId)! - quantity),
          unitPrice: sku.price,
          priceLabel: sku.priceLabel,
          purchasable: enough(skuId),
        };
      },
    );
    const boxes: CartView["boxes"] = cart.boxes.map((box) => {
      const { sku } = parts.get(box.skuId)!;
      const pieces = box.pieces.map((id) => parts.get(id)!);
      const unitPrice = boxPrice(
        sku.price,
        pieces.map((piece) => piece.sku.price),
      );
      return {
        ...box,
        name: boxName(sku),
        slots: sku.slots,
        pieces: pieces.map((piece) => ({
          skuId: piece.sku.id,
          name: piece.product.name,
          image: piece.product.boxImage,
        })),
        unitPrice,
        priceLabel: formatMoney(unitPrice),
        purchasable: [box.skuId, ...box.pieces].every(enough),
      };
    });
    const subtotal = [...items, ...boxes].reduce(
      (sum, line) => sum + line.unitPrice * line.quantity,
      0,
    );
    const shippingFee =
      items.length + boxes.length && subtotal < FREE_SHIPPING_FROM
        ? SHIPPING_FEE
        : 0;
    const total = subtotal + shippingFee;
    return {
      items,
      boxes,
      arriveOn: cart.arriveOn,
      arriveProblem: cart.arriveOn
        ? arrivalProblem(sampleData.gift, cart.arriveOn, koreaToday())
        : null,
      subtotal,
      shippingFee,
      total,
      totalLabel: formatMoney(total),
    };
  },
  async setQuantity(skuId, quantity) {
    if (
      !parts.has(skuId) ||
      parts.get(skuId)!.sku.slots ||
      !Number.isInteger(quantity) ||
      quantity < 0
    )
      throw new Error("수량을 확인해 주세요.");
    const cart = readCart();
    const { [skuId]: _previous, ...rest } = cart.quantities;
    const next = {
      ...cart,
      // 고친 상품이 맨 뒤로 가지 않게 자리를 지킨다.
      quantities: quantity ? { ...cart.quantities, [skuId]: quantity } : rest,
    };
    if (quantity) checkStock(next, [skuId]);
    write(CART, next);
  },
  async saveBox({ arriveOn, id, ...input }) {
    checkArrival(arriveOn);
    const { slots } = parts.get(input.skuId)!.sku;
    if (!slots || input.pieces.length !== slots)
      throw new Error(`${slots}칸을 모두 채워 주세요.`);
    const cart = readCart();
    const box = { ...input, id: id ?? `box-${Date.now()}` };
    const next = {
      ...cart,
      arriveOn,
      boxes: id
        ? cart.boxes.map((saved) => (saved.id === id ? box : saved))
        : [...cart.boxes, box],
    };
    if (next.boxes.length > BOX_LIMIT)
      throw new Error(`선물 상자는 ${BOX_LIMIT}가지까지 담을 수 있어요.`);
    checkStock(next, [box.skuId, ...box.pieces]);
    write(CART, next);
  },
  async removeBox(id) {
    const cart = readCart();
    write(CART, {
      ...cart,
      boxes: cart.boxes.filter((box) => box.id !== id),
    });
  },
  async setArrival(date) {
    if (date) checkArrival(date);
    write(CART, { ...readCart(), arriveOn: date });
  },
};

const savedOrders = () => read<OrderView[]>(ORDERS, []);

/** 결제와 배송이 없는 주문. 최근 10건만 이 브라우저에 남긴다. */
export const sampleOrders: CustomerOrdersAPI & {
  place(couponId?: string | null): Promise<string>;
} = {
  async findAll(_filter, { page, limit }) {
    const orders = savedOrders();
    return {
      items: orders.slice((page - 1) * limit, page * limit),
      page,
      limit,
      total: orders.length,
      totalPages: Math.ceil(orders.length / limit),
    };
  },
  async find(id) {
    const order = savedOrders().find((entry) => entry.id === id);
    if (!order) throw new Error("주문을 찾을 수 없어요.");
    return order;
  },
  async cancel(id) {
    write(
      ORDERS,
      savedOrders().filter((order) => order.id !== id),
    );
  },
  async place(couponId = null) {
    const cart = await sampleCart.find();
    const lines = [...cart.items, ...cart.boxes];
    if (
      !lines.length ||
      lines.some((line) => !line.purchasable) ||
      cart.arriveProblem ||
      (cart.boxes.length && !cart.arriveOn)
    )
      throw new Error(
        "견본 주문을 저장하지 못했습니다. 장바구니에서 수량과 도착일을 확인해 주세요.",
      );
    const coupon = couponId
      ? quoteSampleCoupon(couponId, sampleDiscountLines(), cart.shippingFee)
      : null;
    if (couponId && (!coupon || coupon.reason))
      throw new Error(coupon?.reason ?? "쓸 수 없는 쿠폰이에요.");
    const discount = coupon?.discount ?? 0;
    const total = cart.total - discount;
    const saved = readCart();
    const now = new Date();
    const id = `sample-${now.getTime()}`;
    const item = (
      skuId: string,
      quantity: number,
      boxId: string | null,
      share: number,
    ): OrderView["items"][number] => {
      const { sku, product } = parts.get(skuId)!;
      return {
        id: `${boxId ?? "item"}-${skuId}`,
        skuId,
        name: product.name,
        skuCode: skuId,
        optionLabel: sku.optionLabel,
        unitPrice: sku.price,
        priceLabel: sku.priceLabel,
        quantity,
        refundedQuantity: 0,
        refundableQuantity: 0,
        discount: share,
        refundedAmount: 0,
        image: product.images[0] ?? null,
        boxId,
      };
    };
    const order: OrderView = {
      id,
      number: `견본-${String(now.getTime()).slice(-6)}`,
      customerEmail: "",
      status: "sample",
      statusLabel: "견본 주문",
      paymentStatus: "sample",
      paymentLabel: "결제 없음",
      fulfillmentStatus: "sample",
      fulfillmentLabel: "배송 없음",
      total,
      totalLabel: formatMoney(total),
      createdLabel: now.toLocaleDateString("ko-KR", {
        month: "long",
        day: "numeric",
      }),
      expiresLabel: "",
      subtotalLabel: formatMoney(cart.subtotal),
      discount,
      discountLabel: `-${formatMoney(discount)}`,
      couponName: coupon?.name ?? null,
      shippingFee: cart.shippingFee,
      shippingLabel: formatMoney(cart.shippingFee),
      arriveOn: cart.arriveOn,
      address: {
        name: "",
        phone: "",
        postalCode: "",
        address: "저장하지 않음",
        detail: "",
        memo: "",
      },
      items: orderLines(itemsOf(saved), saved.boxes).map((line, index) =>
        item(
          line.skuId,
          line.quantity,
          line.box === null ? null : saved.boxes[line.box].id,
          coupon?.lines[index] ?? 0,
        ),
      ),
      boxes: cart.boxes.map(({ purchasable: _purchasable, ...box }) => box),
      payment: null,
      refunds: [],
      shipment: null,
      history: [],
    };
    write(ORDERS, [order, ...savedOrders()].slice(0, 10));
    write(CART, { quantities: {}, boxes: [], arriveOn: null });
    if (couponId) spendSampleCoupon(couponId);
    return id;
  },
};
