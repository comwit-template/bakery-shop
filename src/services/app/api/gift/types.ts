import type { GiftView } from "@/lib/gift";
export type * from "@/lib/gift";
export interface GiftAPI {
  /** 상자, 상자에 담을 수 있는 과자, 쉬는 날과 준비 일수. 로그인 없이 본다. */
  find(): Promise<GiftView>;
}
