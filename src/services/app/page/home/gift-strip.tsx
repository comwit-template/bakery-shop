"use client";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { formatMoney } from "@/lib/commerce";
import { GiftBox } from "@/lib/components/gift-box";
import { useGift } from "@/services/app/state/gift";

/** 홈 가운데의 선물 상자. 실제로 고를 수 있는 상자와 과자로 그린다. */
export function GiftStrip() {
  const { choices, actions } = useGift((s) => ({
    choices: s.choices.load(),
    actions: s.actions,
  }));
  const data = choices.data;
  if (!data?.boxes.length || !data.pieces.length) return null;
  return (
    <section className="bh-strip">
      <div className="bh-wrap">
        <header>
          <h2>한 칸씩 골라 담아요</h2>
          <p>상자 가격에 고른 과자 가격을 더합니다.</p>
        </header>
        <ul>
          {data.boxes.map((box, order) => (
            <li key={box.skuId}>
              <Link href="/gift" onClick={() => actions.chooseBox(box.skuId)}>
                <GiftBox
                  cells={Array.from(
                    { length: box.slots },
                    (_, i) =>
                      data.pieces[(i * 3 + order * 2) % data.pieces.length],
                  )}
                />
                <strong>{box.name}</strong>
                <span>
                  상자 {formatMoney(box.price)}
                  <ChevronRight aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
