import { boxName, koreaToday } from "@/lib/commerce";
import type { GiftAPI } from "@/services/app/api/gift";
import { mockApi } from "../runtime";
export const gift = {
  find: mockApi<GiftAPI["find"]>((db) => ({
    settings: db.gift,
    today: koreaToday(),
    boxes: db.products
      .flatMap((product) => product.skus)
      .filter((sku) => sku.slots > 0)
      .map((sku) => ({
        skuId: sku.id,
        name: boxName(sku),
        slots: sku.slots,
        price: sku.price,
        available: sku.available,
      })),
    pieces: db.products.flatMap(({ boxImage, skus, ...product }) =>
      boxImage
        ? skus.map((sku) => ({
            skuId: sku.id,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            categoryId: product.categoryId,
            price: sku.price,
            priceLabel: sku.priceLabel,
            available: sku.available,
            image: boxImage,
          }))
        : [],
    ),
  })),
} satisfies GiftAPI;
