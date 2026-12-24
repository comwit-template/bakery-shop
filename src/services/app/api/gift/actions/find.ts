"use server";
import { createAction } from "@/lib/utils";
import {
  boxName,
  defaultGiftSettings,
  formatMoney,
  koreaToday,
} from "@/lib/commerce";
import { commerceAction } from "@/server/commerce";
import { giftRepository } from "@/server/repository";
import type { GiftView } from "../types";
async function _find(): Promise<GiftView> {
  return commerceAction(async () => {
    const [settings, { boxes, pieces }] = await Promise.all([
      giftRepository.find(),
      giftRepository.findChoices(),
    ]);
    return {
      settings: settings ?? defaultGiftSettings(),
      today: koreaToday(),
      boxes: boxes.map(({ sku }) => ({
        skuId: sku.id,
        name: boxName(sku),
        slots: sku.slots,
        price: sku.price,
        available: sku.onHand - sku.reserved,
      })),
      pieces: pieces.map(({ sku, product }) => ({
        skuId: sku.id,
        productId: product.id,
        slug: product.slug,
        name: product.name,
        categoryId: product.categoryId,
        price: sku.price,
        priceLabel: formatMoney(sku.price),
        available: sku.onHand - sku.reserved,
        image: JSON.parse(product.boxImage!),
      })),
    };
  });
}
export const find = createAction(_find);
