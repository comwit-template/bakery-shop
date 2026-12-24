"use client";
export * from "./types";
export { canPut, maxQuantity, presentDraft, type DraftView } from "./view";
import { create } from "@comwit/state";
import { gift } from "./model";
import { manageActions } from "./actions/manage";
import type { GiftActions, GiftState } from "./types";
export const useGift = create<GiftState, GiftActions>(gift, {
  actions: [manageActions],
});
