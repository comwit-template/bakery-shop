"use client";

import { useCatalog } from "@/services/app/state/catalog";
import { storefrontText } from "@/lib/ui-text";
import { ProductCard } from "@/services/app/_components/product-card";

// 홈 진열을 하나도 만들지 않은 가게에서만 나온다(content.tsx).
// 읽는 상태: useCatalog list(.suspend — 기본 필터, 첫 페이지 10개). 목록 화면과 인자가 달라 캐시 키도 따로다.
// 홈에 다시 오면 같은 인자의 캐시로 바로 그린다. 카드는 평범한 링크 — 상세는 detail 의 `seed` 가 이 캐시에서 항목을 찾아 바로 그린다.
const NEW_ARRIVALS = {
  filter: { search: "", status: "" },
  pageable: { page: 1, limit: 10 },
};

export function NewArrivals() {
  const catalog = useCatalog((state) => ({
    list: state.list.suspend(NEW_ARRIVALS),
  }));
  const list = catalog.list;

  if (list.isError)
    return <p className="bh-section text-destructive">{list.error}</p>;
  if (list.data.items.length === 0) return null;

  return (
    <section className="bh-section">
      <h2>{storefrontText.newArrivals}</h2>
      <ul className="bh-grid">
        {list.data.items.map((product) => (
          <li key={product.id}>
            <ProductCard product={product} />
          </li>
        ))}
      </ul>
    </section>
  );
}
