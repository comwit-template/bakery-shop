"use server";
import { createAction } from "@/lib/utils";
import type * as Types from "../types";
import * as input from "@/lib/commerce";
import { commerceAction, optionsLabel } from "@/server/commerce";
import { cartRepository } from "@/server/repository";
import { requireCustomer } from "@/server/auth";
async function _find(): Promise<Types.CartView> {
  return commerceAction(async () => {
    const actor = await requireCustomer();
    const result = await cartRepository.find(actor.id);
    return {
      subtotal: result.subtotal,
      shippingFee: result.shippingFee,
      total: result.total,
      totalLabel: input.formatMoney(result.total),
      items: result.items.map((r) => ({
        skuId: r.sku.id,
        productId: r.product.id,
        image: JSON.parse(r.product.images)[0] ?? null,
        name: r.product.name,
        optionLabel: optionsLabel(r.sku.options),
        quantity: r.item.quantity,
        available: r.available,
        unitPrice: r.sku.price,
        priceLabel: input.formatMoney(r.sku.price),
        purchasable: r.purchasable,
      })),
      boxes: result.boxes.map((box) => ({
        id: box.id,
        skuId: box.skuId,
        name: input.boxName(box.base.sku),
        slots: box.base.sku.slots,
        pieces: box.pieces.map(({ sku, product }) => ({
          skuId: sku.id,
          name: product.name,
          image: product.boxImage ? JSON.parse(product.boxImage) : null,
        })),
        message: box.message,
        quantity: box.quantity,
        unitPrice: box.unitPrice,
        priceLabel: input.formatMoney(box.unitPrice),
        purchasable: box.purchasable,
      })),
      arriveOn: result.arriveOn,
      arriveProblem: result.arriveProblem,
    };
  });
}
export const find = createAction(_find);
