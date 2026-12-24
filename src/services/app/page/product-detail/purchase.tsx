"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Gift } from "lucide-react";
import { formatMoney, type ProductView } from "@/lib/commerce";
import { useCart } from "@/services/app/state/cart";
import { useGift } from "@/services/app/state/gift";
import { useUser } from "@/services/app/state/user";
import { Button } from "@/lib/components/ui/button";
import { Alert } from "@/lib/components/ui/alert";
import { toast } from "@/lib/components/ui/toast";
import { QuantityStepper } from "@/lib/components/quantity-stepper";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetTitle,
} from "@/lib/components/ui/bottom-sheet";
export function Purchase({
  product,
  mobile,
}: {
  product: ProductView;
  mobile: boolean;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [skuId, setSkuId] = useState(
    product.skus.length === 1 ? product.skus[0].id : "",
  );
  const [quantity, setQuantity] = useState(1);
  const cart = useCart((s) => ({
    busy: s.isSaving,
    error: s.error,
    actions: s.actions,
  }));
  const gift = useGift((s) => ({
    choices: s.choices.load(),
    actions: s.actions,
  }));
  const me = useUser((s) => s.me.data);
  const sku = product.skus.find((item) => item.id === skuId);
  const max = sku ? Math.min(99, sku.available) : 1;
  const canBuy = product.skus.some((item) => item.active && item.available > 0);

  if (product.skus.some((item) => item.slots > 0))
    return (
      <div className={mobile ? "shop-buy-bar" : "bh-options"}>
        <Button asChild size="lg" className="w-full">
          <Link href="/gift">과자 골라 담기</Link>
        </Button>
      </div>
    );

  async function submit(buy: boolean) {
    if (!sku || cart.busy) return;
    if (!me) return router.push("/login");
    if (!(await cart.actions.add(sku.id, quantity))) return;
    setOpen(false);
    if (buy) router.push("/cart");
    else toast.success("장바구니에 담았어요.");
  }
  const options = (
    <div className="bh-options">
      {product.skus.length > 1 && (
        <fieldset disabled={cart.busy}>
          <legend>{product.skus[0].options[0]?.name ?? "옵션"}</legend>
          {product.skus.map((item) => (
            <Button
              key={item.id}
              variant="plain"
              size="none"
              className="bh-choice"
              aria-pressed={skuId === item.id}
              disabled={!item.active || item.available < 1}
              onClick={() => {
                setSkuId(item.id);
                setQuantity(1);
              }}
            >
              {item.optionLabel}
              <span>
                {item.available < 1 ? "품절" : formatMoney(item.price)}
              </span>
            </Button>
          ))}
        </fieldset>
      )}
      {canBuy && (
        <div className="bh-quantity">
          <QuantityStepper
            label="수량"
            value={quantity}
            max={max}
            disabled={!sku || cart.busy}
            onChange={setQuantity}
          />
          {sku && <b>{formatMoney(sku.price * quantity)}</b>}
        </div>
      )}
      {sku && sku.available > 0 && sku.available <= 12 && (
        <p className="bh-note">지금 {sku.available}개 남아 있어요.</p>
      )}
      {cart.error && <Alert tone="destructive">{cart.error}</Alert>}
      <div className="bh-buy">
        <Button
          variant="outline"
          size="lg"
          disabled={!sku || !canBuy || cart.busy}
          onClick={() => void submit(false)}
        >
          장바구니
        </Button>
        <Button
          size="lg"
          disabled={!sku || !canBuy || cart.busy}
          onClick={() => void submit(true)}
        >
          {canBuy ? "바로 구매" : "품절"}
        </Button>
      </div>
      {product.boxImage && canBuy && (
        <Button
          variant="plain"
          size="none"
          className="bh-into-box"
          onClick={() => {
            // 상자 화면을 아직 열지 않았으면 고를 과자를 모르므로 먼저 옮겨 간 다음에 넣는다.
            if (gift.choices.data) gift.actions.put(product.skus[0].id);
            router.push("/gift");
          }}
        >
          <img src={product.boxImage.url} alt="" width={56} height={56} />
          <span>
            선물 상자에 담기
            <small>4구, 6구, 9구 가운데 골라요</small>
          </span>
          <Gift aria-hidden="true" />
        </Button>
      )}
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
          {canBuy ? `${product.priceLabel} 담기` : "품절"}
        </Button>
      </div>
      <BottomSheet open={open} onOpenChange={setOpen}>
        <BottomSheetContent>
          <BottomSheetHeader>
            <BottomSheetTitle>{product.name}</BottomSheetTitle>
          </BottomSheetHeader>
          <div className="min-h-0 overflow-y-auto px-5 pb-6">{options}</div>
        </BottomSheetContent>
      </BottomSheet>
    </>
  ) : (
    options
  );
}
