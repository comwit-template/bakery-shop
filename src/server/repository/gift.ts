import "server-only";
import {
  and,
  asc,
  desc,
  eq,
  gt,
  inArray,
  isNotNull,
  isNull,
} from "drizzle-orm";
import { getDb } from "@/server/db";
import { products, skus, storefrontContent } from "@/server/db/schema";
import {
  arrivalProblem,
  defaultGiftSettings,
  giftSettingsSchema,
  koreaToday,
  type GiftSettings,
} from "@/lib/commerce";
import { ensure, stamp, updated, type Executor } from "./commerce-support";
import { uuid } from "./id";

type SkuRow = {
  sku: typeof skus.$inferSelect;
  product: typeof products.$inferSelect;
};

/** 선물 설정 문서. 저장한 적이 없으면 null 이다. */
export async function find(db?: Executor) {
  const [row] = await (db ?? (await getDb()))
    .select()
    .from(storefrontContent)
    .where(
      and(
        eq(storefrontContent.slug, "gift"),
        isNull(storefrontContent.deletedAt),
      ),
    );
  return row ? giftSettingsSchema.parse(JSON.parse(row.content)) : null;
}
export async function save(input: GiftSettings) {
  const db = await getDb();
  const content = JSON.stringify(input);
  await db
    .insert(storefrontContent)
    .values({ id: uuid(), slug: "gift", content, ...stamp() })
    .onConflictDoUpdate({
      target: storefrontContent.slug,
      set: { content, ...updated(), deletedAt: null },
    });
}

/** 상자(칸이 있는 SKU)와 상자에 담을 수 있는 과자. 판매 중인 것만 나온다. */
export async function findChoices() {
  const db = await getDb();
  const onSale = and(
    isNull(skus.deletedAt),
    eq(skus.active, true),
    isNull(products.deletedAt),
    eq(products.status, "active"),
  );
  const [boxes, pieces] = await Promise.all([
    db
      .select({ sku: skus, product: products })
      .from(skus)
      .innerJoin(products, eq(products.id, skus.productId))
      .where(and(gt(skus.slots, 0), onSale))
      .orderBy(asc(skus.slots)),
    db
      .select({ sku: skus, product: products })
      .from(skus)
      .innerJoin(products, eq(products.id, skus.productId))
      .where(and(isNotNull(products.boxImage), eq(skus.slots, 0), onSale))
      .orderBy(desc(products.createdAt), desc(products.id), asc(skus.price)),
  ]);
  return { boxes, pieces };
}

/** 지금 살 수 있는 SKU 를 찾는다. 하나라도 없으면 거절한다. */
export async function sellable(db: Executor, skuIds: string[]) {
  const rows: SkuRow[] = skuIds.length
    ? await db
        .select({ sku: skus, product: products })
        .from(skus)
        .innerJoin(products, eq(products.id, skus.productId))
        .where(
          and(
            inArray(skus.id, skuIds),
            isNull(skus.deletedAt),
            eq(skus.active, true),
            isNull(products.deletedAt),
            eq(products.status, "active"),
          ),
        )
    : [];
  ensure(
    rows.length === skuIds.length,
    "판매하지 않는 상품이 있어요. 담은 상품을 확인해주세요.",
  );
  return new Map(rows.map((row) => [row.sku.id, row]));
}

/** 상자의 칸이 꽉 찼고, 칸마다 상자에 담을 수 있는 과자인지 본다. */
export function checkBox(
  rows: Map<string, SkuRow>,
  box: { skuId: string; pieces: string[] },
) {
  const { sku } = rows.get(box.skuId)!;
  ensure(sku.slots > 0, "선물 상자를 골라주세요.");
  ensure(
    box.pieces.length === sku.slots,
    `${sku.slots}칸을 모두 채워주세요.`,
    "BOX_INCOMPLETE",
  );
  for (const id of box.pieces) {
    const piece = rows.get(id)!;
    ensure(
      piece.sku.slots === 0 && piece.product.boxImage,
      `${piece.product.name}은(는) 상자에 담을 수 없어요.`,
    );
  }
}

/** 낱개와 상자를 합친 수량이 남은 재고를 넘지 않는지 본다. */
export function checkStock(
  rows: Map<string, SkuRow>,
  need: Map<string, number>,
) {
  for (const [id, quantity] of need) {
    const { sku, product } = rows.get(id)!;
    const available = sku.onHand - sku.reserved;
    ensure(
      available >= quantity,
      `${product.name}의 재고가 부족합니다. 지금 ${available}개까지 담을 수 있어요.`,
      "OUT_OF_STOCK",
    );
  }
}

export async function checkArrival(db: Executor, date: string) {
  const settings = (await find(db)) ?? defaultGiftSettings();
  const problem = arrivalProblem(settings, date, koreaToday());
  ensure(!problem, problem ?? "", "ARRIVAL");
}
