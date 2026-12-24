"use client";
import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/lib/components/ui/button";
import { useCatalog } from "@/services/app/state/catalog";
import {
  canPut,
  useGift,
  type DraftView,
  type GiftView,
} from "@/services/app/state/gift";

/** 상자에 담을 과자 고르기. 누를 때마다 첫 빈칸에 들어간다. */
export function PiecePicker({
  choices,
  view,
  quantity,
}: {
  choices: GiftView;
  view: DraftView;
  quantity: number;
}) {
  const actions = useGift((s) => s.actions);
  const categories = useCatalog((s) => s.categories.load()).data;
  const [category, setCategory] = useState<string | null>(null);
  const groups = categories.filter(({ id }) =>
    choices.pieces.some((piece) => piece.categoryId === id),
  );
  const pieces = category
    ? choices.pieces.filter((piece) => piece.categoryId === category)
    : choices.pieces;
  return (
    <section className="bh-picker">
      <div className="shop-filters" role="group" aria-label="과자 종류">
        {[{ id: null, name: "전체" }, ...groups].map(({ id, name }) => (
          <Button
            key={name}
            variant="plain"
            size="none"
            aria-pressed={category === id}
            onClick={() => setCategory(id)}
          >
            {name}
          </Button>
        ))}
      </div>
      <ul>
        {pieces.map((piece) => {
          const count = view.counts.get(piece.skuId) ?? 0;
          const soldOut = piece.available < 1;
          return (
            <li key={piece.skuId}>
              <Button
                variant="plain"
                size="none"
                aria-label={`${piece.name} 담기, ${piece.priceLabel}${count ? `, ${count}개 담음` : ""}`}
                disabled={view.isFull || !canPut(piece, count, quantity)}
                data-sold-out={soldOut || undefined}
                onClick={() => actions.put(piece.skuId)}
              >
                <span>
                  <img
                    src={piece.image.thumb ?? piece.image.url}
                    width={piece.image.width}
                    height={piece.image.height}
                    alt=""
                    loading="lazy"
                  />
                  {count > 0 ? (
                    <b>{count}</b>
                  ) : soldOut ? (
                    <em>품절</em>
                  ) : (
                    <Plus aria-hidden="true" />
                  )}
                </span>
                {piece.name}
                <small>{piece.priceLabel}</small>
              </Button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
