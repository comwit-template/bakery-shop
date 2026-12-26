"use client";
import type { ReactNode } from "react";
import { formatMoney, summarizePieces, type GiftBoxView } from "@/lib/commerce";
import { GiftBox } from "@/lib/components/gift-box";

/** 담은 상자 한 줄: 그림, 담은 과자, 카드 문구. 장바구니, 주문서, 주문 내역이 함께 쓴다. */
export function GiftBoxLine({
  box,
  children,
}: {
  box: GiftBoxView;
  children?: ReactNode;
}) {
  return (
    <div className="bh-box-line">
      <GiftBox cells={box.pieces} />
      <div>
        <h3>
          {box.name}
          {box.quantity > 1 && <span> × {box.quantity}</span>}
        </h3>
        <p>{summarizePieces(box.pieces)}</p>
        {box.message && <blockquote>{box.message}</blockquote>}
        {box.quantity > 1 && <p>한 상자 {box.priceLabel}</p>}
        <strong>{formatMoney(box.unitPrice * box.quantity)}</strong>
        {children}
      </div>
    </div>
  );
}
