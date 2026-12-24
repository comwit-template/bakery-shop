"use client";
import Link from "next/link";
import type { ProductView } from "@/lib/commerce";
import { useGift } from "@/services/app/state/gift";

type Detail = ProductView["detail"];

/** 큰 사진 두 장(단면, 식감) 다음에 함께 담기 좋은 맛을 놓고, 나머지 사진(포장)을 잇는다. */
const PAIRS_AFTER = 2;

/** 구매 정보 아래로 이어지는 상세페이지. 관리자 상품 수정의 "상세페이지"에서 고치고, 비운 칸은 나오지 않는다. */
export function Story({
  detail,
  showFacts,
}: {
  detail: Detail;
  /** PC 에서는 구매 정보 옆에 이미 나온다. */
  showFacts: boolean;
}) {
  const { scenes, facts, table, notice, pairs } = detail;
  return (
    <div className="bh-story">
      {scenes.slice(0, PAIRS_AFTER).map((scene) => (
        <Scene key={scene.image.url} scene={scene} />
      ))}
      {pairs.length > 0 && <Pairs slugs={pairs} />}
      {scenes.slice(PAIRS_AFTER).map((scene) => (
        <Scene key={scene.image.url} scene={scene} />
      ))}
      {table.rows.length > 0 && (
        <section className="bh-table">
          {table.title && <h2>{table.title}</h2>}
          <div className="overflow-x-auto">
            <table>
              <thead>
                <tr>
                  {table.columns.map((name, index) => (
                    <th key={index} scope="col">
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map(([name, ...values], row) => (
                  <tr key={row}>
                    <th scope="row">{name}</th>
                    {values.map((value, index) => (
                      <td key={index}>{value}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
      {showFacts && <Facts facts={facts} />}
      {notice && <p className="bh-note">{notice}</p>}
    </div>
  );
}

/** 맛, 중량, 보관 방법, 소비기한, 알레르기 재료. */
export function Facts({ facts }: { facts: Detail["facts"] }) {
  if (!facts.length) return null;
  return (
    <section className="bh-facts">
      <h2>드시기 전에</h2>
      <dl>
        {facts.map(({ name, value }, index) => (
          <div key={index}>
            <dt>{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function Scene({
  scene: { image, title, text },
}: {
  scene: Detail["scenes"][number];
}) {
  return (
    <section className="bh-scene">
      <img
        src={image.url}
        width={image.width}
        height={image.height}
        alt={title}
        loading="lazy"
      />
      {(title || text) && (
        <div>
          {title && <h2>{title}</h2>}
          {text && <p>{text}</p>}
        </div>
      )}
    </section>
  );
}

function Pairs({ slugs }: { slugs: string[] }) {
  const choices = useGift((s) => s.choices.load()).data;
  const pieces = slugs.flatMap(
    (slug) => choices?.pieces.find((piece) => piece.slug === slug) ?? [],
  );
  if (!pieces.length) return null;
  return (
    <section className="bh-pairs">
      <h2>같이 담으면 좋아요</h2>
      <ul>
        {pieces.map((piece) => (
          <li key={piece.skuId}>
            <Link href={`/products/${piece.productId}`}>
              <img
                src={piece.image.thumb ?? piece.image.url}
                width={piece.image.width}
                height={piece.image.height}
                alt=""
                loading="lazy"
              />
              {piece.name}
              <span>{piece.priceLabel}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
