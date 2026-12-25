import { z } from "zod";
import type { ImageAsset } from "@/lib/image";
import type { DiscountLine } from "./coupon";

export const MESSAGE_LIMIT = 60;
export const MAX_SLOTS = 16;
export const BOX_LIMIT = 20;

/** 상자 하나. `pieces` 의 순서가 칸의 순서다. 같은 과자를 여러 칸에 넣으면 그만큼 되풀이한다. */
export const giftBoxSchema = z.object({
  skuId: z.string().uuid(),
  pieces: z.array(z.string().uuid()).min(1).max(MAX_SLOTS),
  message: z.string().trim().max(MESSAGE_LIMIT).default(""),
  quantity: z.number().int().min(1).max(BOX_LIMIT),
});
export type GiftBoxInput = z.infer<typeof giftBoxSchema>;

/** 장바구니에 담을 때는 고칠 상자의 id 와 도착일을 함께 보낸다. */
export const cartBoxSchema = giftBoxSchema.extend({
  id: z.string().uuid().optional(),
  arriveOn: z.string(),
});
export type CartBoxInput = z.infer<typeof cartBoxSchema>;

type Line = { skuId: string; quantity: number };
type Box = { skuId: string; pieces: string[]; quantity: number };

/** 상자 하나를 만드는 데 드는 SKU 와 개수. 상자 자체도 하나 센다. */
export function boxParts({ skuId, pieces }: Omit<Box, "quantity">): Line[] {
  const counts = new Map<string, number>([[skuId, 1]]);
  for (const piece of pieces) counts.set(piece, (counts.get(piece) ?? 0) + 1);
  return [...counts].map(([id, quantity]) => ({ skuId: id, quantity }));
}

/** 낱개와 상자를 합쳐 SKU 마다 모두 몇 개가 필요한지. 재고는 이 숫자로만 견준다. */
export function stockDemand(items: Line[], boxes: Box[]) {
  const need = new Map<string, number>();
  const add = (skuId: string, quantity: number) =>
    need.set(skuId, (need.get(skuId) ?? 0) + quantity);
  for (const item of items) add(item.skuId, item.quantity);
  for (const box of boxes)
    for (const part of boxParts(box))
      add(part.skuId, part.quantity * box.quantity);
  return need;
}

/**
 * 주문에 남는 줄. 낱개 다음에 상자마다 상자와 과자를 적는다. 쿠폰 할인도 이 줄에 나눈다.
 * `box` 는 그 줄이 든 상자의 순서이고 낱개면 null 이다.
 */
export function orderLines(items: Line[], boxes: Box[]) {
  return [
    ...items.map(({ skuId, quantity }) => ({
      skuId,
      quantity,
      box: null as number | null,
    })),
    ...boxes.flatMap((box, index) =>
      boxParts(box).map((part) => ({
        skuId: part.skuId,
        quantity: part.quantity * box.quantity,
        box: index as number | null,
      })),
    ),
  ];
}
/** 할인 계산에 넣을 줄. 상자에 든 과자에는 상자의 상품도 함께 적는다. */
export function discountLines(
  items: Line[],
  boxes: Box[],
  skuOf: (skuId: string) => { productId: string; price: number },
): DiscountLine[] {
  return orderLines(items, boxes).map(({ skuId, quantity, box }) => ({
    productId: skuOf(skuId).productId,
    unitPrice: skuOf(skuId).price,
    quantity,
    ...(box === null
      ? {}
      : { boxProductId: skuOf(boxes[box].skuId).productId }),
  }));
}

export const boxPrice = (box: number, pieces: number[]) =>
  pieces.reduce((sum, price) => sum + price, box);

/** 상자 이름은 옵션 값(`4구`)이고, 옵션이 없으면 칸 수로 부른다. */
export function boxName({
  options,
  slots,
}: {
  options: string | { value: string }[];
  slots: number;
}) {
  const [first] = (
    typeof options === "string" ? JSON.parse(options) : options
  ) as { value: string }[];
  return `${first?.value ?? `${slots}구`} 상자`;
}

/** 4구는 2×2, 6구는 3×2, 9구는 3×3 으로 놓는다. */
export const boxColumns = (slots: number) => Math.ceil(Math.sqrt(slots));

export type GiftPieceView = {
  skuId: string;
  name: string;
  image: ImageAsset | null;
};
/** 장바구니, 주문서, 주문 내역, 관리자 주문이 함께 쓰는 상자 모양. */
export type GiftBoxView = {
  id: string;
  skuId: string;
  name: string;
  slots: number;
  pieces: GiftPieceView[];
  message: string;
  quantity: number;
  unitPrice: number;
  priceLabel: string;
};
export type CartBoxView = GiftBoxView & { purchasable: boolean };

/** `플레인 휘낭시에 ×2 · 꿀 마들렌` */
export function summarizePieces(pieces: Pick<GiftPieceView, "name">[]) {
  const counts = new Map<string, number>();
  for (const { name } of pieces) counts.set(name, (counts.get(name) ?? 0) + 1);
  return [...counts]
    .map(([name, count]) => (count > 1 ? `${name} ×${count}` : name))
    .join(" · ");
}
