"use client";
import { useOrders } from "@/services/app/state/orders";
import { formatArrival } from "@/lib/commerce";
import { Button } from "@/lib/components/ui/button";
import { Alert } from "@/lib/components/ui/alert";
import { OrderItems } from "./order-items";
export { OrderDetailSkeleton } from "./skeleton";
export default function OrderDetail({ orderId }: { orderId: string }) {
  const state = useOrders((s) => ({
    detail: s.detail.load(orderId),
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const order = state.detail.data;
  if (state.detail.isError)
    return (
      <Alert tone="destructive">
        주문을 불러오지 못했습니다.
        <Button onClick={() => void state.actions.refresh()}>다시 시도</Button>
      </Alert>
    );
  if (!order)
    return (
      <p role="status" className="shop-loading">
        주문을 불러오는 중…
      </p>
    );
  const facts = [
    ["도착일", order.arriveOn ? formatArrival(order.arriveOn) : "미지정"],
    ["배송지", `${order.address.address} ${order.address.detail}`],
    ...(order.shipment
      ? [
          [
            "배송 조회",
            `${order.shipment.carrier} ${order.shipment.trackingNumber} · ${order.shipment.statusLabel}`,
          ],
        ]
      : []),
    ["상품 금액", order.subtotalLabel],
    ...(order.discount
      ? [[order.couponName ?? "쿠폰 할인", order.discountLabel]]
      : []),
    ["배송비", order.shippingLabel],
    ["주문 합계", order.totalLabel],
  ];
  return (
    <main className="bh-page bh-order">
      <h1>{order.status === "sample" ? "저장한 견본 주문" : "주문 상세"}</h1>
      <p className="bh-note">
        {order.displayNumber ?? order.number} · {order.createdLabel} ·{" "}
        {order.status === "sample"
          ? "실제 주문·결제·배송 없음"
          : `${order.statusLabel} · ${order.fulfillmentLabel}`}
      </p>
      <OrderItems order={order} />
      <dl>
        {facts.map(([name, value]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {state.error && <Alert tone="destructive">{state.error}</Alert>}
      {order.paymentStatus === "unpaid" && order.status !== "cancelled" && (
        <Button
          variant="outline"
          disabled={state.busy}
          onClick={() => void state.actions.cancel(order.id)}
        >
          미결제 주문 취소
        </Button>
      )}
    </main>
  );
}
