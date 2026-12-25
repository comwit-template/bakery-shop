import { couponCode, formatMoney } from "@/lib/commerce";
import { couponLabels, phaseOf } from "@/lib/content";
import type { CouponsAPI } from "@/services/app/api/coupons";
import { write } from "./browser";
import { CLAIMS, claims, offer, quoteSampleCoupon } from "./content";
import { sampleContent } from "./content-items";
import { sampleCart, sampleDiscountLines } from "./visitor";

/** 견본 쿠폰. 받은 쿠폰은 이 브라우저에만 남고, 할인은 지금 장바구니로 서버와 똑같이 계산한다. */
export const sampleCoupons: CouponsAPI = {
  offers: async () =>
    sampleContent()
      .coupons.filter((coupon) => phaseOf(coupon) === "open")
      .map(offer),
  async mine() {
    const { coupons } = sampleContent();
    return claims().flatMap(({ id, used }) => {
      const coupon = coupons.find((item) => item.id === id);
      if (!coupon) return [];
      const open = phaseOf(coupon) === "open";
      return [
        {
          id,
          ...couponLabels(coupon),
          usable: open && !used,
          stateLabel: used ? "사용 완료" : open ? "사용 가능" : "기간 종료",
        },
      ];
    });
  },
  async claim(request) {
    const id =
      "code" in request
        ? couponCode.safeParse(request.code).data
        : request.couponId;
    const coupon = sampleContent().coupons.find((item) => item.id === id);
    if (!coupon) throw new Error("쓸 수 없는 쿠폰이에요.");
    if (phaseOf(coupon) !== "open") throw new Error("기간이 끝난 쿠폰이에요.");
    if (claims().some((claim) => claim.id === id))
      throw new Error("이미 받은 쿠폰이에요.");
    write(CLAIMS, [{ id: coupon.id, used: false }, ...claims()]);
  },
  async choices() {
    const { shippingFee } = await sampleCart.find();
    const lines = sampleDiscountLines();
    return claims()
      .flatMap(({ id }) => {
        const quote = quoteSampleCoupon(id, lines, shippingFee);
        return quote
          ? [
              {
                id,
                name: quote.name,
                discount: quote.discount,
                discountLabel: `-${formatMoney(quote.discount)}`,
                reason: quote.reason,
              },
            ]
          : [];
      })
      .sort((a, b) => b.discount - a.discount);
  },
};
