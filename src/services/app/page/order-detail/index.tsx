"use client";
import { useOrders } from "@/services/app/state/orders";
import { formatArrival } from "@/lib/commerce";
import { Button } from "@/lib/components/ui/button";
import { Alert } from "@/lib/components/ui/alert";
import { GiftBoxLine } from "@/services/app/_components/gift-box-line";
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
  // 상자에 들어간 줄은 상자 그림으로 보여 주므로 낱개만 따로 적는다.
  const loose = order.items.filter((item) => !item.boxId);
  const facts = [
    [
      "받을 날",
      order.arriveOn
        ? formatArrival(order.arriveOn)
        : "준비되는 대로 보내 드려요",
    ],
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
    ["배송비", order.shippingLabel],
    ["합계", order.totalLabel],
  ];
  return (
    <main className="bh-page bh-order">
      <h1>주문 상세</h1>
      <p className="bh-note">
        {order.displayNumber ?? order.number} · {order.createdLabel} ·{" "}
        {order.statusLabel} · {order.fulfillmentLabel}
      </p>
      <ul className="bh-lines">
        {order.boxes.map((box) => (
          <li key={box.id}>
            <GiftBoxLine box={box} />
          </li>
        ))}
        {loose.map((item) => (
          <li key={item.id}>
            {item.image && (
              <img
                src={item.image.thumb ?? item.image.url}
                width={item.image.width}
                height={item.image.height}
                alt=""
              />
            )}
            <div>
              <h2>{item.name}</h2>
              <p>
                {item.optionLabel !== "기본" && `${item.optionLabel} · `}
                {item.quantity}개
              </p>
              <strong>{item.priceLabel}</strong>
            </div>
          </li>
        ))}
      </ul>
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
