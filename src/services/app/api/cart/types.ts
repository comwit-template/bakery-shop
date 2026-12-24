import type * as Types from "@/lib/commerce";
import type { PageRequest, Pageable } from "@/server/repository/types";
export type * from "@/lib/commerce";
export interface CartAPI {
  find(): Promise<Types.CartView>;
  setQuantity(skuId: string, quantity: number): Promise<void>;
  /** 선물 상자를 담는다. `id` 가 있으면 그 상자를 고친다. */
  saveBox(box: Types.CartBoxInput): Promise<void>;
  removeBox(id: string): Promise<void>;
  /** 희망 도착일. null 이면 준비되는 대로 보낸다. */
  setArrival(date: string | null): Promise<void>;
}
