import type { MetadataRoute } from "next";
import { config } from "@/server/config";
import { sampleArticles, sampleData, sampleEvents } from "@/lib/sample-shop";
import { sampleShop } from "@/lib/shop-mode";
import {
  articleRepository,
  catalogRepository,
  eventRepository,
} from "@/server/repository";
import { connection } from "next/server";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const base = config.SITE_URL;
  if (!base) return [];
  const paths = ["/", "/products", "/gift"];
  if (sampleShop)
    paths.push(...sampleData.products.map((p) => "/products/" + p.id));
  for (let page = 1; !sampleShop; page++) {
    const result = await catalogRepository.findAll(
      { search: "", status: "" },
      { page, limit: 100 },
      true,
    );
    paths.push(...result.items.map((p) => "/products/" + p.id));
    if (page >= result.totalPages) break;
  }
  // 진행 중이거나 끝난 이벤트와 공개한 글. 하나도 없으면 목록 주소도 넣지 않는다.
  const first = { page: 1, limit: 100 };
  const [events, articles] = await Promise.all(
    sampleShop
      ? [sampleEvents.findAll(first), sampleArticles.findAll(first)]
      : [
          eventRepository.findVisible(first),
          articleRepository.findVisible(first),
        ],
  );
  for (const [path, { items }] of [
    ["/events", events],
    ["/magazine", articles],
  ] as const)
    if (items.length)
      paths.push(path, ...items.map((item) => `${path}/${item.slug}`));
  return paths.map((path) => ({
    url: new URL(path, base).href,
    changeFrequency: "weekly",
    priority: path === "/" ? 1 : 0.8,
  }));
}
