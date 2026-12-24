"use server";
import { createAction } from "@/lib/utils";
import * as input from "@/lib/commerce";
import { commerceAction } from "@/server/commerce";
import { cartRepository } from "@/server/repository";
import { requireCustomer } from "@/server/auth";
async function _removeBox(id: string): Promise<void> {
  return commerceAction(async () => {
    const actor = await requireCustomer();
    await cartRepository.removeBox(actor.id, input.entityId.parse(id));
  });
}
export const removeBox = createAction(_removeBox);
