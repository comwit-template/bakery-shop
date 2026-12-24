"use server";
import { createAction } from "@/lib/utils";
import * as input from "@/lib/commerce";
import { commerceAction } from "@/server/commerce";
import { cartRepository } from "@/server/repository";
import { requireCustomer } from "@/server/auth";
async function _saveBox(box: input.CartBoxInput): Promise<void> {
  return commerceAction(async () => {
    const actor = await requireCustomer();
    await cartRepository.saveBox(actor.id, input.cartBoxSchema.parse(box));
  });
}
export const saveBox = createAction(_saveBox);
