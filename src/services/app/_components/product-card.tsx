"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Gift, Plus } from "lucide-react";
import type { ProductView } from "@/lib/commerce";
import { Button } from "@/lib/components/ui/button";
import { Skeleton } from "@/lib/components/ui/skeleton";
import { toast } from "@/lib/components/ui/toast";
import { useCart } from "@/services/app/state/cart";
import { useUser } from "@/services/app/state/user";

/**
 * 상품 카드(목록·홈 공용). 사진과 이름은 상세로 가는 평범한 `<Link>` 다. 상세는 detail 모델의 `seed` 가 이 항목을 찾아
 * 바로 그린다(state.ai.md → Detail seed). 옵션이 하나뿐인 과자는 사진 위 단추로 바로 담는다.
 */
export function ProductCard({
  product,
  action,
}: {
  product: ProductView;
  /** 고를 옵션이 여럿인 상품에 놓는 담기 단추. */
  action?: ReactNode;
}) {
  const image = product.images[0];
  const isBox = product.skus.some((sku) => sku.slots > 0);
  const soldOut = product.skus.every((sku) => !sku.active || !sku.available);
  const href = isBox ? "/gift" : `/products/${product.id}`;
  return (
    <article className="bh-card">
      <Link href={href}>
        <div className="bh-card-photo" data-sold-out={soldOut || undefined}>
          {image ? (
            <img
              src={image.thumb ?? image.url}
              width={image.width}
              height={image.height}
              alt=""
              loading="lazy"
              decoding="async"
            />
          ) : null}
          {soldOut && <span>품절</span>}
        </div>
        <h3>{product.name}</h3>
        <p>
          {isBox
            ? `상자 ${product.priceLabel} · 과자 별도`
            : product.priceLabel}
        </p>
      </Link>
      {isBox ? (
        <Link
          href="/gift"
          aria-label="선물 상자 구성하기"
          className="bh-card-add"
        >
          <Gift aria-hidden="true" />
        </Link>
      ) : (
        product.skus.length === 1 && !soldOut && <AddButton product={product} />
      )}
      {action}
    </article>
  );
}

function AddButton({ product }: { product: ProductView }) {
  const router = useRouter();
  const me = useUser((s) => s.me.data);
  const cart = useCart((s) => ({ busy: s.isSaving, actions: s.actions }));
  return (
    <Button
      variant="plain"
      size="none"
      className="bh-card-add"
      aria-label={`${product.name} 장바구니에 담기`}
      disabled={cart.busy}
      onClick={async () => {
        if (!me) return router.push("/login");
        const added = await cart.actions.add(product.skus[0].id, 1);
        if (added) toast.success(`${product.name}을(를) 담았어요.`);
        else toast.error("지금은 더 담을 수 없어요. 재고를 확인해 주세요.");
      }}
    >
      <Plus aria-hidden="true" />
    </Button>
  );
}

/** ProductCard 와 같은 자리·크기의 뼈대. 목록·홈 Suspense fallback 이 쓴다. */
export function ProductCardBones() {
  return (
    <div aria-hidden>
      <Skeleton className="aspect-square w-full rounded-card" />
      <Skeleton className="mt-3 h-5 w-3/4" />
      <Skeleton className="mt-1 h-5 w-16" />
    </div>
  );
}
