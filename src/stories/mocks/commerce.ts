import { boxName, boxPrice, formatMoney, type CartView } from "@/lib/commerce";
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
