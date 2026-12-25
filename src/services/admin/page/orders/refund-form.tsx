"use client";
import { useState } from "react";
import { Button } from "@/lib/components/ui/button";
import { Input } from "@/lib/components/ui/input";
import { Checkbox } from "@/lib/components/ui/checkbox";
import { QuantityStepper } from "@/lib/components/quantity-stepper";
import { TextField } from "@/lib/components/ui/text-field";
import {
  formatMoney,
  refundAmount,
  summarizePieces,
  type OrderView,
  type RefundInput,
} from "@/lib/commerce";
export function RefundForm({
  order,
  busy,
  onRefund,
}: {
  order: OrderView;
  busy: boolean;
  onRefund(request: Omit<RefundInput, "requestKey">): void;
}) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [reason, setReason] = useState("");
  const [shipping, setShipping] = useState(false);
  const [restock, setRestock] = useState(
    order.fulfillmentStatus === "unfulfilled",
  );
  const rows = [
    ...order.boxes.map((box) => ({
      id: box.id,
      name: box.name,
      optionLabel: summarizePieces(box.pieces),
      refundableQuantity: Math.min(
        ...order.items
          .filter((item) => item.boxId === box.id)
          .map((item) =>
            Math.floor(
              item.refundableQuantity / (item.quantity / box.quantity),
            ),
          ),
      ),
    })),
    ...order.items.filter((item) => !item.boxId),
  ];
  // 상자는 통째로 환불한다. 상자 하나에 든 만큼씩 줄마다 나눠 보낸다.
  const items = order.items.flatMap((item) => {
    const box = order.boxes.find(({ id }) => id === item.boxId);
    const quantity = box
      ? (quantities[box.id] ?? 0) * (item.quantity / box.quantity)
      : (quantities[item.id] ?? 0);
    return quantity > 0 ? [{ item, quantity }] : [];
  });
  // 쿠폰 할인을 뺀, 실제로 낸 금액. 서버가 같은 식으로 다시 계산한다.
  const estimate = items.reduce(
    (sum, { item, quantity }) =>
      sum + refundAmount(item, Math.min(quantity, item.refundableQuantity)),
    0,
  );
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        onRefund({
          orderId: order.id,
          items: items.map(({ item, quantity }) => ({
            orderItemId: item.id,
            quantity,
          })),
          reason,
          refundShipping: shipping,
          restock,
        });
      }}
    >
      <h3 className="text-title-md">환불 수량</h3>

      {rows.map((item) => (
        <div key={item.id} className="flex items-center justify-between gap-3">
          <p className="text-body-sm">
            {item.name} · {item.optionLabel}
            <span className="block text-caption text-muted-foreground">
              환불 가능 {item.refundableQuantity}개
            </span>
          </p>
          <QuantityStepper
            label={`${item.name} 환불 수량`}
            min={0}
            max={item.refundableQuantity}
            value={quantities[item.id] ?? 0}
            onChange={(quantity) =>
              setQuantities({ ...quantities, [item.id]: quantity })
            }
          />
        </div>
      ))}
      <div className="flex flex-wrap gap-5">
        <label className="flex items-center gap-2 text-body-sm">
          <Checkbox
            checked={shipping}
            onCheckedChange={setShipping}
            disabled={!order.shippingFee}
          />
          배송비 포함
        </label>
        <label className="flex items-center gap-2 text-body-sm">
          <Checkbox
            title="실제 반품 입고를 확인한 경우에만 재고를 복원합니다."
            aria-description="실제 반품 입고를 확인한 경우에만 선택"
            checked={restock}
            onCheckedChange={setRestock}
          />
          재고 복원
        </label>
      </div>
      <TextField label="환불 사유" required>
        <Input
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          minLength={2}
          maxLength={120}
          required
        />
      </TextField>
      <p className="text-body-sm">
        상품 환불 금액 <b className="tabular-nums">{formatMoney(estimate)}</b>
        {order.discount > 0 ? " (쿠폰 할인을 뺀 금액)" : null}
      </p>
      <Button type="submit" variant="destructive" disabled={busy}>
        선택 항목 환불
      </Button>
    </form>
  );
}
