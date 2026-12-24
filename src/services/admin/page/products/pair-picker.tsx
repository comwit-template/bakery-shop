"use client";
import { Button } from "@/lib/components/ui/button";
import { useAdminCatalog } from "@/services/admin/state/catalog";

const LIMIT = 6;

/** 상세페이지의 "같이 담으면 좋아요". 상자에 담을 수 있는 과자 가운데 고른다. */
export function PairPicker({
  slug,
  value,
  onChange,
}: {
  slug: string;
  value: string[];
  onChange(value: string[]): void;
}) {
  const products = useAdminCatalog((s) =>
    s.list.load({
      filter: { search: "", status: "active" },
      pageable: { page: 1, limit: 100 },
    }),
  ).data.items.filter((product) => product.boxImage && product.slug !== slug);
  if (!products.length)
    return (
      <p className="text-body-sm text-muted-foreground">
        상자에 담는 사진을 올린 과자가 있으면 여기에서 고를 수 있어요.
      </p>
    );
  return (
    <div className="flex flex-wrap gap-2">
      {products.map((product) => {
        const chosen = value.includes(product.slug);
        return (
          <Button
            key={product.id}
            type="button"
            size="sm"
            variant={chosen ? "default" : "outline"}
            aria-pressed={chosen}
            disabled={!chosen && value.length >= LIMIT}
            onClick={() =>
              onChange(
                chosen
                  ? value.filter((item) => item !== product.slug)
                  : [...value, product.slug],
              )
            }
          >
            {product.name}
          </Button>
        );
      })}
    </div>
  );
}
