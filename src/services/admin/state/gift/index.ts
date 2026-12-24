"use client";
export * from "./types";
import { create } from "@comwit/state";
import { domain } from "./model";
import { manageActions } from "./actions/manage";
import type { DomainActions, DomainState } from "./types";
export const useGiftSettings = create<DomainState, DomainActions>(domain, {
  actions: [manageActions],
});
