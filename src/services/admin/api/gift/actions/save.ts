"use server";
import { createAction } from "@/lib/utils";
import { giftSettingsSchema, type GiftSettings } from "@/lib/commerce";
import { requireAdmin } from "@/server/auth";
import { giftRepository } from "@/server/repository";
import { commerceAction } from "@/server/commerce";
async function _save(settings: GiftSettings) {
  return commerceAction(async () => {
    await requireAdmin();
    await giftRepository.save(giftSettingsSchema.parse(settings));
  });
}
export const save = createAction(_save);
