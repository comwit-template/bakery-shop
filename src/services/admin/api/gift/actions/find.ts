"use server";
import { createAction } from "@/lib/utils";
import { defaultGiftSettings } from "@/lib/commerce";
import { requireAdmin } from "@/server/auth";
import { giftRepository } from "@/server/repository";
import { commerceAction } from "@/server/commerce";
async function _find() {
  return commerceAction(async () => {
    await requireAdmin();
    return (await giftRepository.find()) ?? defaultGiftSettings();
  });
}
export const find = createAction(_find);
