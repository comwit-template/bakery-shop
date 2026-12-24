import { boxPrice } from "@/lib/commerce";
import type { GiftDraft, GiftPieceOption, GiftView } from "./types";

/** 고르고 있는 상자를 화면에 그릴 모양으로 바꾼다. 아직 고르지 않았으면 6구부터 보여 준다. */
export function presentDraft(choices: GiftView, draft: GiftDraft) {
  const { boxes } = choices;
  const box =
    boxes.find((option) => option.skuId === draft.boxSkuId) ??
    boxes.find((option) => option.slots === 6) ??
    boxes[0];
  if (!box) return null;
  const pieces = new Map(choices.pieces.map((piece) => [piece.skuId, piece]));
  const cells = Array.from(
    { length: box.slots },
    (_, index) => pieces.get(draft.cells[index] ?? "") ?? null,
  );
  const filled = cells.filter((cell) => cell !== null);
  const counts = new Map<string, number>();
  for (const { skuId } of filled)
    counts.set(skuId, (counts.get(skuId) ?? 0) + 1);
  const unitPrice = boxPrice(
    box.price,
    filled.map((piece) => piece.price),
  );
  return {
    box,
    cells,
    filled: filled.length,
    isFull: filled.length === box.slots,
    counts,
    unitPrice,
    total: unitPrice * draft.quantity,
  };
}

/** 이 상자에 한 개 더 넣을 수 있는지. 같은 상자를 여러 개 담으면 그만큼 곱해서 센다. */
export const canPut = (
  piece: GiftPieceOption,
  count: number,
  quantity: number,
) => (count + 1) * quantity <= piece.available;

/** 같은 상자를 몇 개까지 담을 수 있는지. */
export function maxQuantity(
  draft: NonNullable<ReturnType<typeof presentDraft>>,
  limit: number,
) {
  return Math.max(
    1,
    Math.min(
      limit,
      draft.box.available,
      ...draft.cells.flatMap((cell) =>
        cell ? Math.floor(cell.available / draft.counts.get(cell.skuId)!) : [],
      ),
    ),
  );
}
export type DraftView = NonNullable<ReturnType<typeof presentDraft>>;
