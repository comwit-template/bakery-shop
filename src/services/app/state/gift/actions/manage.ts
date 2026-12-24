import { action } from "@comwit/state";
import { cart as api } from "../../source";
import { cart } from "../../cart/model";
import { mutate } from "@/lib/commerce-state";
import type { CartBoxView } from "@/lib/commerce";
import { emptyDraft, gift } from "../model";
import { canPut, presentDraft } from "../view";
import type { GiftActions, GiftDraft } from "../types";
export const manageActions = action<GiftActions>(({ state }) => {
  class ManageActions {
    private model = state(gift);
    private get view() {
      const choices = this.model.choices.data;
      return choices && presentDraft(choices, this.model.draft);
    }
    chooseBox(skuId: string) {
      const draft = this.model.draft;
      this.model.draft = {
        ...draft,
        boxSkuId: skuId,
        // 빈칸을 앞으로 당겨야 작은 상자로 바꿔도 담은 것이 덜 빠진다.
        cells: draft.cells.filter((cell) => cell !== null),
      };
    }
    put(skuId: string) {
      const view = this.view;
      if (!view || view.isFull) return;
      const piece = this.model.choices.data!.pieces.find(
        (option) => option.skuId === skuId,
      );
      const { quantity } = this.model.draft;
      if (!piece || !canPut(piece, view.counts.get(skuId) ?? 0, quantity))
        return;
      const cells = view.cells.map((cell) => cell?.skuId ?? null);
      cells[cells.indexOf(null)] = skuId;
      this.model.draft = { ...this.model.draft, cells };
    }
    takeOut(index: number) {
      const cells = [...this.model.draft.cells];
      cells[index] = null;
      this.model.draft = { ...this.model.draft, cells };
    }
    change(patch: Partial<GiftDraft>) {
      this.model.draft = { ...this.model.draft, ...patch };
    }
    edit(box: CartBoxView, arriveOn: string | null) {
      this.model.error = null;
      this.model.draft = {
        id: box.id,
        boxSkuId: box.skuId,
        cells: box.pieces.map((piece) => piece.skuId),
        message: box.message,
        quantity: box.quantity,
        arriveOn,
      };
    }
    async save() {
      const view = this.view;
      const { id, message, arriveOn, quantity } = this.model.draft;
      if (!view?.isFull || !arriveOn) return false;
      let saved = false;
      await mutate(this.model, async () => {
        await api.saveBox({
          ...(id ? { id } : {}),
          skuId: view.box.skuId,
          pieces: view.cells.flatMap((cell) => cell?.skuId ?? []),
          message,
          arriveOn,
          quantity,
        });
        saved = true;
        // 다음 상자도 같은 날 도착하므로 날짜는 남긴다.
        this.model.draft = { ...emptyDraft(), arriveOn };
        await state(cart).cart.refetch();
      });
      return saved;
    }
  }
  return new ManageActions();
});
