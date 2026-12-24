import type { AdminGiftAPI } from "@/services/admin/api/gift";
import { mockApi } from "../runtime";
export const adminGift = {
  find: mockApi<AdminGiftAPI["find"]>((db) => db.gift),
  save: mockApi<AdminGiftAPI["save"]>((db, settings) => {
    db.gift = settings;
  }),
} satisfies AdminGiftAPI;
