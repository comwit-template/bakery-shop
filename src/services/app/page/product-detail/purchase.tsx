"use client";
import { useState } from "react";
import Link from "next/link";
import type { ProductView } from "@/lib/commerce";
import { Button } from "@/lib/components/ui/button";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@/lib/components/ui/bottom-sheet";
import { PurchaseOptions } from "@/services/app/_components/purchase-options";
export function Purchase({
  product,
  mobile,
}: {
  product: ProductView;
  mobile: boolean;
}) {
  const [open, setOpen] = useState(false);
  const canBuy = product.skus.some((item) => item.active && item.available > 0);

  if (product.skus.some((item) => item.slots > 0))
    return (
      <div className={mobile ? "shop-buy-bar" : "bh-options"}>
        <Button asChild size="lg" className="w-full">
          <Link href="/gift">선물 상자 구성하기</Link>
        </Button>
      </div>
    );

  return mobile ? (
    <>
      <div className="shop-buy-bar">
        <Button
          className="w-full"
          size="lg"
          disabled={!canBuy}
          onClick={() => setOpen(true)}
        >
          {canBuy
            ? product.skus.length > 1
              ? "옵션·수량 선택"
              : `${product.priceLabel} 수량 선택`
            : "품절"}
        </Button>
      </div>
      <BottomSheet open={open} onOpenChange={setOpen}>
        <BottomSheetContent className="!bg-card before:!hidden after:!hidden">
          <BottomSheetHeader>
            <BottomSheetTitle>{product.name}</BottomSheetTitle>
          </BottomSheetHeader>
          <div className="min-h-0 overflow-y-auto px-5 pb-6">
            <PurchaseOptions product={product} onDone={() => setOpen(false)} />
          </div>
        </BottomSheetContent>
      </BottomSheet>
    </>
  ) : (
    <PurchaseOptions product={product} />
  );
}
