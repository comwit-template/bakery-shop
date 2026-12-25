"use server";
import { createAction } from "@/lib/utils";
import { discountLines, quoteCoupon } from "@/lib/commerce";
import { requireCustomer } from "@/server/auth";
import { commerceAction, discountLabel } from "@/server/commerce";
import { cartRepository, couponRepository } from "@/server/repository";
import type { CouponChoice } from "../types";
async function _choices(): Promise<CouponChoice[]> {
  return commerceAction(async () => {
    const { id } = await requireCustomer();
    const [cart, claims] = await Promise.all([
      cartRepository.find(id),
      couponRepository.findClaims(id),
    ]);
    const skus = new Map(
      [
        ...cart.items,
        ...cart.boxes.flatMap((box) => [box.base, ...box.pieces]),
      ].map(({ sku }) => [sku.id, sku] as const),
    );
    const lines = discountLines(
      cart.items.map(({ item }) => item),
      cart.boxes.map((box) => ({
        skuId: box.skuId,
        pieces: box.pieces.map(({ sku }) => sku.id),
        quantity: box.quantity,
      })),
      (skuId) => skus.get(skuId)!,
    );
    return claims
      .filter((row) => !couponRepository.claimProblem(row))
      .map(({ claim, coupon }) => {
        const { discount, reason } = quoteCoupon(
          couponRepository.couponTerms(coupon),
          lines,
          cart.shippingFee,
        );
        return {
          id: claim.id,
          name: coupon.name,
          discount,
          discountLabel: discountLabel(discount),
          reason,
        };
      })
      .sort((a, b) => b.discount - a.discount);
  });
}
export const choices = createAction(_choices);
