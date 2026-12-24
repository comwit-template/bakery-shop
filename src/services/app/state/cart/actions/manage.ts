import { action } from "@comwit/state";
import { cart as api } from "../../source";
import { mutate } from "@/lib/commerce-state";
import type { CartBoxInput } from "@/lib/commerce";
import { cart } from "../model";
import type { CartActions } from "../types";
export const manageActions = action<CartActions>(({ state }) => {
  class CartActions {
    private model = state(cart);
    async add(skuId: string, quantity: number) {
      if (this.model.isSaving) return false;
      this.model.isSaving = true;
      this.model.error = null;
      try {
        const current = await api.find();
        const previous =
          current.items.find((item) => item.skuId === skuId)?.quantity ?? 0;
        await api.setQuantity(skuId, previous + quantity);
        await this.refresh();
        return true;
      } catch (error) {
        this.model.error =
          error instanceof Error ? error.message : "담지 못했습니다.";
        return false;
      } finally {
        this.model.isSaving = false;
      }
    }
    async saveBox(box: CartBoxInput) {
      let saved = false;
      await mutate(this.model, async () => {
        await api.saveBox(box);
        saved = true;
        await this.refresh();
      });
      return saved;
    }
    async removeBox(id: string) {
      await mutate(this.model, async () => {
        await api.removeBox(id);
        await this.refresh();
      });
    }
    async setArrival(date: string | null) {
      await mutate(this.model, async () => {
        await api.setArrival(date);
        await this.refresh();
      });
    }
    async refresh() {
      await this.model.cart.refetch();
    }
    async setQuantity(skuId: string, quantity: number) {
      await mutate(this.model, async () => {
        await api.setQuantity(skuId, quantity);
        await this.refresh();
      });
    }
  }
  return new CartActions();
});
