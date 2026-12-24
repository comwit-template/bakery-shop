import type { Query } from "@comwit/state";
import type { CartBoxInput, CartView } from "@/lib/commerce";
export type * from "@/lib/commerce";
export type CartState = {
  cart: Query<CartView | null, string>;
  isSaving: boolean;
  error: string | null;
};
export type CartActions = {
  add(skuId: string, quantity: number): Promise<boolean>;
  setQuantity(skuId: string, quantity: number): Promise<void>;
  /** 선물 상자를 담거나 고친다. 담았으면 true, 못 담았으면 이유는 `error` 에 있다. */
  saveBox(box: CartBoxInput): Promise<boolean>;
  removeBox(id: string): Promise<void>;
  setArrival(date: string | null): Promise<void>;
  refresh(): Promise<void>;
};
