import type { Query } from "@comwit/state";
import type { CartBoxView } from "@/lib/commerce";
import type { GiftView } from "@/services/app/api/gift";
export type * from "@/services/app/api/gift";
/** 담기 전까지 고르고 있는 상자. 화면을 옮겨 다녀도 남는다. */
export type GiftDraft = {
  /** 장바구니에서 고치러 온 상자의 id. 새로 담으면 null. */
  id: string | null;
  boxSkuId: string | null;
  cells: (string | null)[];
  message: string;
  arriveOn: string | null;
  quantity: number;
};
export type GiftState = {
  choices: Query<GiftView | null>;
  draft: GiftDraft;
  isSaving: boolean;
  error: string | null;
};
export type GiftActions = {
  /** 상자를 바꾼다. 담아 둔 과자는 앞 칸부터 들어가는 만큼 옮긴다. */
  chooseBox(skuId: string): void;
  /** 첫 빈칸에 넣는다. */
  put(skuId: string): void;
  takeOut(index: number): void;
  change(
    patch: Partial<Pick<GiftDraft, "message" | "arriveOn" | "quantity">>,
  ): void;
  edit(box: CartBoxView, arriveOn: string | null): void;
  /** 장바구니에 담고 상자를 비운다. 담지 못하면 false 이고 이유는 `error` 에 있다. */
  save(): Promise<boolean>;
};
