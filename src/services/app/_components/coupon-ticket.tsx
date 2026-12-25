"use client";
import { Button } from "@/lib/components/ui/button";
import type { CouponView } from "@/lib/commerce";
import { sampleShop } from "@/lib/shop-mode";
import { useHydrated } from "@/lib/use-hydrated";
import { useCoupons } from "@/services/app/state/coupons";

/** 쿠폰 한 장과 받기 단추. */
export function CouponTicket({ coupon }: { coupon: CouponView }) {
  const { busy, actions, mine } = useCoupons((s) => ({
    busy: s.isSaving,
    actions: s.actions,
    mine: sampleShop ? s.mine.load().data : [],
  }));
  // 견본에서 받은 쿠폰은 브라우저만 안다. 서버가 그린 이벤트에는 받기 전으로 나오므로 여기서 다시 본다.
  const hydrated = useHydrated();
  const claimed = hydrated && mine.some((claim) => claim.id === coupon.id);
  return (
    <div className="bh-ticket">
      <CouponText coupon={coupon} />
      <Button
        disabled={busy || claimed || !coupon.claimable}
        onClick={() => void actions.claim({ couponId: coupon.id })}
      >
        {claimed ? "받았어요" : coupon.stateLabel}
      </Button>
    </div>
  );
}

export function CouponText({
  coupon,
}: {
  coupon: Pick<
    CouponView,
    "name" | "benefitLabel" | "conditionLabel" | "periodLabel"
  >;
}) {
  return (
    <div>
      <strong>{coupon.benefitLabel}</strong>
      <b>{coupon.name}</b>
      <small>
        {coupon.conditionLabel}
        <br />
        {coupon.periodLabel}
      </small>
    </div>
  );
}
