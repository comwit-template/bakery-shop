import type { GiftSettings } from "@/lib/commerce";
export type { GiftSettings } from "@/lib/commerce";
export interface AdminGiftAPI {
  find(): Promise<GiftSettings>;
  save(settings: GiftSettings): Promise<void>;
}
