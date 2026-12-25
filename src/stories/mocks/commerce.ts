import {
  boxName,
  boxPrice,
  discountLines,
  formatMoney,
  type CartView,
} from "@/lib/commerce";
import type { MockData } from "./data";

export function cartView(db: MockData, quantities = db.cart): CartView {
  const items: CartView["items"] = [];
  for (const product of db.products) {
    for (const sku of product.skus) {
      const quantity = quantities[sku.id] ?? 0;
      if (quantity > 0)
        items.push({
          skuId: sku.id,
          productId: product.id,
          image: product.images[0] ?? null,
          name: product.name,
          optionLabel: sku.optionLabel,
          quantity,
          available: sku.available,
          unitPrice: sku.price,
          priceLabel: sku.priceLabel,
          purchasable:
            product.status === "active" &&
            sku.active &&
            sku.available >= quantity,
        });
    }
  }
  const parts = new Map(
    db.products.flatMap((product) =>
      product.skus.map((sku) => [sku.id, { sku, product }] as const),
    ),
  );
  const boxes: CartView["boxes"] = db.boxes.map((box) => {
    const { sku } = parts.get(box.skuId)!;
    const pieces = box.pieces.map((id) => parts.get(id)!);
    const unitPrice = boxPrice(
      sku.price,
      pieces.map((piece) => piece.sku.price),
    );
    return {
      ...box,
      name: boxName(sku),
      slots: sku.slots,
      pieces: pieces.map((piece) => ({
        skuId: piece.sku.id,
        name: piece.product.name,
        image: piece.product.boxImage,
      })),
      unitPrice,
      priceLabel: formatMoney(unitPrice),
      purchasable: true,
    };
  });
  const lines: { unitPrice: number; quantity: number }[] = [...items, ...boxes];
  const subtotal = lines.reduce(
    (total, item) => total + item.unitPrice * item.quantity,
    0,
  );
  const shippingFee =
    !lines.length || subtotal >= db.settings.freeShippingThreshold
      ? 0
      : db.settings.shippingFee;
  return {
    items,
    boxes,
    arriveOn: db.arriveOn,
    arriveProblem: null,
    subtotal,
    shippingFee,
    total: subtotal + shippingFee,
    totalLabel: formatMoney(subtotal + shippingFee),
  };
}

/** 쿠폰 할인을 나눌 줄. 서버와 같은 계산을 쓴다. */
export const cartDiscountLines = (cart: CartView, db: MockData) =>
  discountLines(
    cart.items,
    cart.boxes.map((box) => ({
      ...box,
      pieces: box.pieces.map((piece) => piece.skuId),
    })),
    (skuId) => {
      const product = db.products.find((item) =>
        item.skus.some((sku) => sku.id === skuId),
      )!;
      return {
        productId: product.id,
        price: product.skus.find((sku) => sku.id === skuId)!.price,
      };
    },
  );
