"use server";
import { createAction } from "@/lib/utils";
import * as input from "@/lib/commerce";
import { commerceAction } from "@/server/commerce";
import { cartRepository } from "@/server/repository";
import { requireCustomer } from "@/server/auth";
async function _setArrival(date: string | null): Promise<void> {
  return commerceAction(async () => {
    const actor = await requireCustomer();
    await cartRepository.setArrival(
      actor.id,
      input.dateSchema.nullable().parse(date),
    );
  });
}
export const setArrival = createAction(_setArrival);
