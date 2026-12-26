"use client";
import type { ReactNode } from "react";
import { formatMoney, type CartView, type CouponChoice } from "@/lib/commerce";

/** 상품 금액, 배송비, 합계. 장바구니와 주문서가 함께 쓴다. */
export function CartSummary({
  cart,
  coupon,
  picker,
  children,
}: {
  cart: Pick<CartView, "subtotal" | "shippingFee" | "total">;
  /** 주문서에서 고른 쿠폰. 배송비는 깎지 않는다. */
  coupon?: CouponChoice | null;
  /** 금액 위에 놓는 쿠폰 고르기. */
  picker?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <aside className="bh-summary">
      {picker}
      <dl>
        <div>
          <dt>상품 금액</dt>
          <dd>{formatMoney(cart.subtotal)}</dd>
        </div>
        {coupon && (
          <div>
            <dt>{coupon.name}</dt>
            <dd>{coupon.discountLabel}</dd>
          </div>
        )}
        <div>
          <dt>배송비</dt>
          <dd>{cart.shippingFee ? formatMoney(cart.shippingFee) : "무료"}</dd>
        </div>
        <div>
          <dt>주문 합계</dt>
          <dd>{formatMoney(cart.total - (coupon?.discount ?? 0))}</dd>
        </div>
      </dl>
      {children}
    </aside>
  );
}
