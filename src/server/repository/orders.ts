import "server-only";
import { getPaymentConfiguration } from "@/server/payments";
import { atomic, type AddStatement } from "./atomic";
import {
  and,
  asc,
  count,
  desc,
  eq,
  inArray,
  isNull,
  like,
  lte,
  or,
  sql,
} from "drizzle-orm";
import { getDb } from "@/server/db";
import {
  auditLogs,
  inventoryMovements,
  inventoryReservations,
  orderBoxes,
  orderItems,
  orders,
  payments,
  refundItems,
  refunds,
  shipments,
  skus,
} from "@/server/db/schema";
import {
  boxName,
  boxPrice,
  discountLines,
  orderLines,
  stockDemand,
  type CheckoutInput,
  type GiftPieceView,
  type ListFilter,
  type ShipmentInput,
} from "@/lib/commerce";
import {
  audit,
  ensure,
  offset,
  paginate,
  shopSettings,
  stamp,
  updated,
  type Executor,
} from "./commerce-support";
import { checkArrival, checkBox, checkStock, sellable } from "./gift";
import { findClaimName, holdClaim, quoteClaim, releaseClaim } from "./coupons";
import { uuid } from "./id";
import { enqueue } from "./notifications";
import type { PageRequest } from "./types";

export async function findAll(
  filter: ListFilter,
  pageable: PageRequest,
  customerId?: string,
) {
  const db = await getDb();
  const where = and(
    isNull(orders.deletedAt),
    customerId ? eq(orders.customerId, customerId) : undefined,
    filter.status
      ? eq(orders.status, filter.status as typeof orders.$inferSelect.status)
      : undefined,
    filter.search
      ? or(
          like(orders.number, `%${filter.search}%`),
          like(orders.customerEmail, `%${filter.search}%`),
        )
      : undefined,
  );
  const items = await db
    .select()
    .from(orders)
    .where(where)
    .orderBy(desc(orders.createdAt), desc(orders.id))
    .limit(pageable.limit)
    .offset(offset(pageable));
  const [total] = await db.select({ value: count() }).from(orders).where(where);
  return paginate(items, total.value, pageable);
}
export async function findById(id: string, customerId?: string) {
  const db = await getDb();
  const [order] = await db
    .select()
    .from(orders)
    .where(
      and(
        eq(orders.id, id),
        isNull(orders.deletedAt),
        customerId ? eq(orders.customerId, customerId) : undefined,
      ),
    );
  ensure(order, "주문을 찾을 수 없습니다.", "NOT_FOUND");
  const [items, boxes, paymentRows, refundRows, shipmentRows, history] =
    await Promise.all([
      db.select().from(orderItems).where(eq(orderItems.orderId, id)),
      db
        .select()
        .from(orderBoxes)
        .where(eq(orderBoxes.orderId, id))
        .orderBy(asc(orderBoxes.createdAt), asc(orderBoxes.id)),
      db.select().from(payments).where(eq(payments.orderId, id)),
      db
        .select()
        .from(refunds)
        .where(eq(refunds.orderId, id))
        .orderBy(desc(refunds.createdAt)),
      db.select().from(shipments).where(eq(shipments.orderId, id)),
      db
        .select()
        .from(auditLogs)
        .where(eq(auditLogs.entityId, id))
        .orderBy(desc(auditLogs.createdAt))
        .limit(100),
    ]);
  const refunded = await db
    .select({
      orderItemId: refundItems.orderItemId,
      amount: sql<number>`SUM(${refundItems.amount})`,
    })
    .from(refundItems)
    .innerJoin(refunds, eq(refunds.id, refundItems.refundId))
    .where(and(eq(refunds.orderId, id), eq(refunds.status, "succeeded")))
    .groupBy(refundItems.orderItemId);
  return {
    ...order,
    couponName: order.couponClaimId
      ? await findClaimName(order.couponClaimId)
      : null,
    items: items.map((item) => ({
      ...item,
      refundedAmount: Number(
        refunded.find((row) => row.orderItemId === item.id)?.amount ?? 0,
      ),
    })),
    boxes,
    payment: paymentRows[0] ?? null,
    refunds: refundRows,
    shipment: shipmentRows[0] ?? null,
    history,
  };
}
export async function create(
  input: CheckoutInput,
  customer: { id: string; email: string },
) {
  getPaymentConfiguration();
  const settings = shopSettings();
  const { items, boxes = [], arriveOn = null } = input;
  return atomic(async (tx, add) => {
    const [old] = await tx
      .select()
      .from(orders)
      .where(
        and(
          eq(orders.customerId, customer.id),
          eq(orders.requestKey, input.requestKey),
        ),
      );
    if (old) {
      ensure(
        input.expectedTotal === undefined || input.expectedTotal === old.total,
        "주문 금액이 변경됐습니다. 주문서를 다시 확인해주세요.",
        "PRICE_CHANGED",
      );
      const oldItems = await tx
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, old.id));
      const oldBoxes = await tx
        .select()
        .from(orderBoxes)
        .where(eq(orderBoxes.orderId, old.id));
      ensure(
        old.shippingAddress === JSON.stringify(input.address) &&
          old.couponClaimId === (input.couponClaimId ?? null) &&
          contents(
            oldItems.filter((item) => !item.boxId),
            oldBoxes.map((box) => ({
              ...box,
              pieces: (JSON.parse(box.pieces) as GiftPieceView[]).map(
                (piece) => piece.skuId,
              ),
            })),
            old.arriveOn,
          ) === contents(items, boxes, arriveOn),
        "다른 주문에 사용된 요청키입니다.",
      );
      return old;
    }
    ensure(items.length + boxes.length, "주문할 상품을 담아주세요.");
    for (const { quantity } of [...items, ...boxes])
      ensure(
        Number.isInteger(quantity) && quantity > 0 && quantity <= 99,
        "주문 수량을 확인해주세요.",
      );
    ensure(
      arriveOn || !boxes.length,
      "선물 상자를 받을 날을 골라주세요.",
      "ARRIVAL",
    );
    if (arriveOn) await checkArrival(tx, arriveOn);
    const need = stockDemand(items, boxes);
    const rows = await sellable(tx, [...need.keys()]);
    for (const { skuId } of items)
      ensure(
        rows.get(skuId)!.sku.slots === 0,
        "선물 상자는 과자를 채워서 담아주세요.",
      );
    for (const box of boxes) checkBox(rows, box);
    const price = (skuId: string) => rows.get(skuId)!.sku.price;
    const boxTotal = (box: (typeof boxes)[number]) =>
      boxPrice(price(box.skuId), box.pieces.map(price));
    // 상자도 과자도 저장된 SKU 가격으로만 더한다. 화면이 보낸 금액은 아래에서 견주기만 한다.
    const gross =
      items.reduce((sum, item) => sum + price(item.skuId) * item.quantity, 0) +
      boxes.reduce((sum, box) => sum + boxTotal(box) * box.quantity, 0);
    ensure(
      Number.isSafeInteger(gross) && gross > 0 && gross <= 1_000_000_000,
      "결제 가능한 주문 금액을 초과했습니다.",
    );
    // 무료배송은 할인 전 금액으로 정한다. 쿠폰을 써도 배송비가 바뀌지 않는다.
    const shippingFee =
      gross >= settings.freeShippingThreshold ? 0 : settings.shippingFee;
    const coupon = input.couponClaimId
      ? await quoteClaim(
          tx,
          input.couponClaimId,
          customer.id,
          discountLines(items, boxes, (skuId) => rows.get(skuId)!.sku),
          shippingFee,
        )
      : null;
    const discount = coupon?.discount ?? 0;
    const subtotal = gross - discount;
    ensure(
      input.expectedTotal === undefined ||
        input.expectedTotal === subtotal + shippingFee,
      "결제 금액이 변경됐습니다. 장바구니를 새로고침해 주세요.",
    );
    checkStock(rows, need);
    const id = uuid();
    const expiresAt = new Date(
      Date.now() + settings.reservationMinutes * 60_000,
    );
    const order: typeof orders.$inferSelect = {
      id,
      number: `order-${id}`,
      customerId: customer.id,
      customerEmail: customer.email,
      requestKey: input.requestKey,
      subtotal,
      discount,
      couponClaimId: input.couponClaimId ?? null,
      shippingFee,
      total: subtotal + shippingFee,
      shippingAddress: JSON.stringify(input.address),
      arriveOn,
      expiresAt,
      status: "pending",
      paymentStatus: "unpaid",
      fulfillmentStatus: "unfulfilled",
      ...stamp(),
    };
    add(tx.insert(orders).values(order));
    if (order.couponClaimId)
      holdClaim(tx, add, order.couponClaimId, id, discount);
    const boxIds = boxes.map(() => uuid());
    for (const [index, box] of boxes.entries()) {
      const { sku } = rows.get(box.skuId)!;
      add(
        tx.insert(orderBoxes).values({
          id: boxIds[index],
          orderId: id,
          skuId: box.skuId,
          name: boxName(sku),
          slots: sku.slots,
          pieces: JSON.stringify(
            box.pieces.map((skuId): GiftPieceView => {
              const { product } = rows.get(skuId)!;
              return {
                skuId,
                name: product.name,
                image: product.boxImage ? JSON.parse(product.boxImage) : null,
              };
            }),
          ),
          message: box.message ?? "",
          unitPrice: boxTotal(box),
          quantity: box.quantity,
          ...stamp(),
        }),
      );
    }
    for (const [index, line] of orderLines(items, boxes).entries()) {
      const { sku, product } = rows.get(line.skuId)!;
      const [image]: unknown[] = JSON.parse(product.images);
      add(
        tx.insert(orderItems).values({
          id: uuid(),
          orderId: id,
          skuId: line.skuId,
          boxId: line.box === null ? null : boxIds[line.box],
          productName: product.name,
          skuCode: sku.code,
          options: sku.options,
          unitPrice: sku.price,
          quantity: line.quantity,
          discount: coupon?.lines[index] ?? 0,
          image: image ? JSON.stringify(image) : null,
          ...stamp(),
        }),
      );
    }
    // 같은 과자가 낱개와 여러 상자에 나뉘어 있어도 예약은 SKU 마다 하나다.
    for (const [skuId, quantity] of need) {
      add(
        tx
          .update(skus)
          .set({ reserved: sql`${skus.reserved} + ${quantity}`, ...updated() })
          .where(eq(skus.id, skuId)),
      );
      add(
        tx.insert(inventoryReservations).values({
          id: uuid(),
          orderId: id,
          skuId,
          quantity,
          expiresAt,
          ...stamp(),
        }),
      );
    }
    add(
      tx.insert(payments).values({
        id: uuid(),
        orderId: id,
        providerOrderId: order.number,
        amount: order.total,
        idempotencyKey: uuid(),
        mode: settings.mode,
        ...stamp(),
      }),
    );
    add(audit(tx, customer.id, "order.created", id));
    return order;
  });
}
/** 같은 요청인지 견줄 때 쓰는 주문 내용. 담은 순서는 상관없고 상자 안의 칸 순서는 상관있다. */
function contents(
  items: { skuId: string; quantity: number }[],
  boxes: {
    skuId: string;
    pieces: string[];
    message?: string;
    quantity: number;
  }[],
  arriveOn: string | null,
) {
  const sorted = (rows: unknown[]) =>
    rows.map((row) => JSON.stringify(row)).sort();
  return JSON.stringify([
    sorted(items.map(({ skuId, quantity }) => [skuId, quantity])),
    sorted(
      boxes.map(({ skuId, pieces, message = "", quantity }) => [
        skuId,
        pieces,
        message,
        quantity,
      ]),
    ),
    arriveOn,
  ]);
}
/** 결제하지 않고 끝난 주문이 잡아 둔 재고와 쿠폰을 돌려준다. */
export async function releaseReservations(
  tx: Executor,
  add: AddStatement,
  orderId: string,
) {
  releaseClaim(tx, add, orderId);
  const reservations = await tx
    .select()
    .from(inventoryReservations)
    .where(
      and(
        eq(inventoryReservations.orderId, orderId),
        eq(inventoryReservations.status, "held"),
      ),
    );
  for (const row of reservations) {
    add(
      tx
        .update(skus)
        .set({
          reserved: sql`${skus.reserved} - ${row.quantity}`,
          ...updated(),
        })
        .where(eq(skus.id, row.skuId)),
    );
    add(
      tx
        .update(inventoryReservations)
        .set({ status: "released", ...updated() })
        .where(eq(inventoryReservations.id, row.id)),
    );
  }
}
export async function consumeReservations(
  tx: Executor,
  add: AddStatement,
  orderId: string,
) {
  const reservations = await tx
    .select()
    .from(inventoryReservations)
    .where(eq(inventoryReservations.orderId, orderId));
  ensure(
    reservations.length && reservations.every((r) => r.status === "held"),
    "재고 예약 확인이 필요합니다.",
    "STOCK_REVIEW",
  );
  for (const row of reservations) {
    add(
      tx
        .update(skus)
        .set({
          reserved: sql`${skus.reserved} - ${row.quantity}`,
          onHand: sql`${skus.onHand} - ${row.quantity}`,
          ...updated(),
        })
        .where(eq(skus.id, row.skuId)),
    );
    add(
      tx
        .update(inventoryReservations)
        .set({ status: "consumed", ...updated() })
        .where(eq(inventoryReservations.id, row.id)),
    );
    add(
      tx.insert(inventoryMovements).values({
        id: uuid(),
        skuId: row.skuId,
        orderId,
        quantity: -row.quantity,
        kind: "sale",
        reason: "결제 승인",
        actorId: "payment",
        requestKey: `sale-${row.id}`,
        ...stamp(),
      }),
    );
  }
}
export async function cancelUnpaid(
  id: string,
  actorId: string,
  customerId?: string,
) {
  const db = await getDb();
  await atomic(async (tx, add) => {
    const [order] = await tx
      .select()
      .from(orders)
      .where(
        and(
          eq(orders.id, id),
          customerId ? eq(orders.customerId, customerId) : undefined,
        ),
      );
    ensure(order, "주문을 찾을 수 없습니다.");
    if (order.status === "cancelled" || order.status === "expired") return;
    const [payment] = await tx
      .select()
      .from(payments)
      .where(eq(payments.orderId, id));
    ensure(
      order.status === "pending" &&
        ["ready", "failed"].includes(payment.status),
      "승인 중이거나 결제된 주문은 결제 확인 또는 환불 처리가 필요합니다.",
    );
    await releaseReservations(tx, add, id);
    add(
      tx
        .update(orders)
        .set({ status: "cancelled", ...updated() })
        .where(eq(orders.id, id)),
    );
    add(
      tx
        .update(payments)
        .set({ status: "failed", ...updated() })
        .where(eq(payments.orderId, id)),
    );
    add(audit(tx, actorId, "order.cancelled", id));
    enqueue(tx, add, "cancelled", order);
  });
}
export async function expirePending() {
  const db = await getDb();
  return atomic(async (tx, add) => {
    const rows = await tx
      .select({ order: orders, payment: payments })
      .from(orders)
      .innerJoin(payments, eq(payments.orderId, orders.id))
      .where(
        and(
          eq(orders.status, "pending"),
          lte(orders.expiresAt, new Date()),
          inArray(payments.status, ["ready", "failed"]),
        ),
      )
      .limit(100);
    for (const { order } of rows) {
      await releaseReservations(tx, add, order.id);
      add(
        tx
          .update(orders)
          .set({ status: "expired", ...updated() })
          .where(eq(orders.id, order.id)),
      );
      add(
        tx
          .update(payments)
          .set({ status: "failed", ...updated() })
          .where(eq(payments.orderId, order.id)),
      );
      add(audit(tx, "system", "order.expired", order.id));
    }
    return rows.length;
  });
}
export async function ship(input: ShipmentInput, actorId: string) {
  const db = await getDb();
  await atomic(async (tx, add) => {
    const [order] = await tx
      .select()
      .from(orders)
      .where(eq(orders.id, input.orderId));
    ensure(
      order &&
        order.status === "confirmed" &&
        ["paid", "partially_refunded"].includes(order.paymentStatus),
      "결제가 확인된 주문만 발송할 수 있습니다.",
    );
    const [payment] = await tx
      .select()
      .from(payments)
      .where(eq(payments.orderId, input.orderId));
    ensure(!payment.pendingRefundId, "진행 중인 환불을 먼저 확인해주세요.");
    const remainingItems = await tx
      .select({ id: orderItems.id })
      .from(orderItems)
      .where(
        and(
          eq(orderItems.orderId, input.orderId),
          sql`${orderItems.refundedQuantity} < ${orderItems.quantity}`,
        ),
      )
      .limit(1);
    ensure(
      remainingItems.length,
      "모든 상품이 환불된 주문은 발송할 수 없습니다.",
    );
    ensure(
      order.fulfillmentStatus === "unfulfilled",
      "이미 발송한 주문입니다.",
    );
    add(
      tx.insert(shipments).values({
        id: uuid(),
        orderId: input.orderId,
        carrier: input.carrier,
        trackingNumber: input.trackingNumber,
        shippedAt: new Date(),
        ...stamp(),
      }),
    );
    add(
      tx
        .update(orders)
        .set({ fulfillmentStatus: "shipped", ...updated() })
        .where(eq(orders.id, input.orderId)),
    );
    enqueue(tx, add, "shipped", order, input);
    add(
      audit(tx, actorId, "shipment.created", input.orderId, {
        carrier: input.carrier,
        trackingNumber: input.trackingNumber,
      }),
    );
  });
}
export async function deliver(orderId: string, actorId: string) {
  const db = await getDb();
  await atomic(async (tx, add) => {
    const changed = await tx
      .select()
      .from(orders)
      .where(
        and(
          eq(orders.id, orderId),
          eq(orders.status, "confirmed"),
          eq(orders.fulfillmentStatus, "shipped"),
        ),
      );
    add(
      tx
        .update(orders)
        .set({
          fulfillmentStatus: "delivered",
          status: "completed",
          ...updated(),
        })
        .where(eq(orders.id, orderId)),
    );
    ensure(changed.length, "배송 중인 주문만 배송 완료로 처리할 수 있습니다.");
    const [payment] = await tx
      .select()
      .from(payments)
      .where(eq(payments.orderId, orderId));
    ensure(!payment.pendingRefundId, "진행 중인 환불을 먼저 확인해주세요.");
    add(
      tx
        .update(shipments)
        .set({ status: "delivered", deliveredAt: new Date(), ...updated() })
        .where(eq(shipments.orderId, orderId)),
    );
    add(audit(tx, actorId, "shipment.delivered", orderId));
    enqueue(tx, add, "delivered", changed[0]);
  });
}
