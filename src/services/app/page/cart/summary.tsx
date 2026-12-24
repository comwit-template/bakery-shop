"use client";
import type { ReactNode } from "react";
import { formatMoney, type CartView } from "@/lib/commerce";

/** 상품 금액, 배송비, 합계. 장바구니와 주문서가 함께 쓴다. */
export function CartSummary({
  cart,
  children,
}: {
  cart: Pick<CartView, "subtotal" | "shippingFee" | "totalLabel">;
  children?: ReactNode;
}) {
  return (
    <aside className="bh-summary">
      <dl>
        <div>
          <dt>상품 금액</dt>
          <dd>{formatMoney(cart.subtotal)}</dd>
        </div>
        <div>
          <dt>배송비</dt>
          <dd>{cart.shippingFee ? formatMoney(cart.shippingFee) : "무료"}</dd>
        </div>
        <div>
          <dt>합계</dt>
          <dd>{cart.totalLabel}</dd>
        </div>
      </dl>
      {children}
    </aside>
  );
}
