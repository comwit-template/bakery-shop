"use client";
import Link from "next/link";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/lib/components/ui/select";
import type { CartView, CouponChoice } from "@/lib/commerce";
import { useCoupons } from "@/services/app/state/coupons";

const NONE = "none";

/** 주문서에서 받은 쿠폰 하나를 고른다. 할인은 장바구니가 바뀔 때마다 다시 받는다. */
export function CouponPicker({
  cart,
  selected,
  onChange,
}: {
  cart: CouponCart;
  selected: string | null;
  onChange(coupon: CouponChoice | null): void;
}) {
  const choices = useCoupons((s) => s.choices.load(couponKey(cart)));
  const usable = choices.data.filter((coupon) => !coupon.reason);
  if (choices.isSuccess && !choices.data.length)
    return (
      <p className="bh-coupon">
        쿠폰
        <Link href="/account/coupons">쿠폰 받으러 가기</Link>
      </p>
    );
  return (
    <div className="bh-coupon">
      <span>쿠폰</span>
      <Select
        value={selected ?? NONE}
        disabled={choices.isLoading}
        onValueChange={(id) =>
          onChange(choices.data.find((coupon) => coupon.id === id) ?? null)
        }
      >
        <SelectTrigger className="w-full" aria-label="쿠폰">
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="!bg-card before:!hidden after:!hidden">
          <SelectItem value={NONE}>
            {usable.length
              ? `쓸 수 있는 쿠폰 ${usable.length}장`
              : "쓸 수 있는 쿠폰이 없어요"}
          </SelectItem>
          {choices.data.map((coupon) => (
            <SelectItem
              key={coupon.id}
              value={coupon.id}
              disabled={Boolean(coupon.reason)}
            >
              {coupon.name} {coupon.reason ?? coupon.discountLabel}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

type CouponCart = Pick<CartView, "items" | "boxes">;
/** 담은 낱개와 상자. 바뀌면 할인을 다시 계산한다. */
const couponKey = ({ items, boxes }: CouponCart) =>
  [
    ...items.map((line) => `${line.skuId}:${line.quantity}`),
    ...boxes.map((box) =>
      [box.skuId, ...box.pieces.map((piece) => piece.skuId)]
        .join("+")
        .concat(`:${box.quantity}`),
    ),
  ].join(",");

/** 고른 뒤 장바구니가 바뀌었으면 지금 값으로 다시 찾는다. */
export function useChosenCoupon(
  cart: CouponCart | null,
  selected: string | null,
) {
  const choices = useCoupons((s) =>
    cart ? s.choices.load(couponKey(cart)) : s.choices,
  );
  return (
    choices.data.find((coupon) => coupon.id === selected && !coupon.reason) ??
    null
  );
}
