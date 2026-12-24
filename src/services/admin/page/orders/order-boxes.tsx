"use client";
import { summarizePieces, type OrderView } from "@/lib/commerce";
import { GiftBox } from "@/lib/components/gift-box";

/** 손님이 장바구니와 주문서에서 본 것과 같은 상자. 담을 순서와 카드 문구를 보고 그대로 포장한다. */
export function OrderBoxes({ boxes }: { boxes: OrderView["boxes"] }) {
  return boxes.map((box) => (
    <div
      key={box.id}
      className="grid grid-cols-[148px_1fr] items-start gap-4 border-b border-border py-4"
    >
      <GiftBox cells={box.pieces} />
      <div className="space-y-2 text-body-sm">
        <div className="flex justify-between gap-3">
          <p className="font-semibold">{box.name}</p>
          <p className="font-medium tabular-nums">
            {box.priceLabel} × {box.quantity}
          </p>
        </div>
        <p className="text-soft-foreground">{summarizePieces(box.pieces)}</p>
        <p className="rounded-control bg-secondary px-3 py-2">
          {box.message || "빈 카드"}
        </p>
      </div>
    </div>
  ));
}
