import type { MetadataRoute } from "next";
import { config } from "@/server/config";
import { sampleData } from "@/lib/sample-shop";
import { sampleShop } from "@/lib/shop-mode";
import { catalogRepository } from "@/server/repository";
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
  return paths.map((path) => ({
    url: new URL(path, base).href,
    changeFrequency: "weekly",
    priority: path === "/" ? 1 : 0.8,
  }));
}
