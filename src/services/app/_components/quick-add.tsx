"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { useMobile } from "@comwit/ui";
import type { ProductView } from "@/lib/commerce";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@/lib/components/ui/bottom-sheet";
import { Button } from "@/lib/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/lib/components/ui/dialog";
import { ProductCard } from "./product-card";
import { PurchaseOptions } from "./purchase-options";

/** 묶음처럼 고를 것이 있는 상품을 보던 글에서 바로 담는 창. */
function QuickAdd({ product }: { product: ProductView }) {
  const { isMobile } = useMobile();
  const [open, setOpen] = useState(false);
  const options = (
    <PurchaseOptions product={product} onDone={() => setOpen(false)} />
  );
  return (
    <>
      <Button
        variant="plain"
        size="none"
        className="bh-card-add"
        aria-label={`${product.name} 골라 담기`}
        onClick={() => setOpen(true)}
      >
        <Plus aria-hidden="true" />
      </Button>
      {isMobile ? (
        <BottomSheet open={open} onOpenChange={setOpen}>
          <BottomSheetContent
            aria-describedby={undefined}
            className="!bg-card before:!hidden after:!hidden"
          >
            <BottomSheetHeader>
              <BottomSheetTitle>{product.name}</BottomSheetTitle>
            </BottomSheetHeader>
            <div className="min-h-0 overflow-y-auto px-5 pb-6">{options}</div>
          </BottomSheetContent>
        </BottomSheet>
      ) : (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent
            aria-describedby={undefined}
            className="!bg-card before:!hidden after:!hidden"
          >
            <DialogTitle>{product.name}</DialogTitle>
            {options}
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}

/** 글 속 상품. 과자는 사진 위 단추로 바로, 묶음은 창에서 골라 담는다. */
export function AddableGrid({ products }: { products: ProductView[] }) {
  return (
    <ul className="bh-grid">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard
            product={product}
            action={
              product.skus.length > 1 &&
              product.skus.every((sku) => !sku.slots) &&
              product.skus.some((sku) => sku.active && sku.available > 0) && (
                <QuickAdd product={product} />
              )
            }
          />
        </li>
      ))}
    </ul>
  );
}
