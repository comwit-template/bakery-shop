import { model, query } from "@comwit/state";
import { gift as api } from "../source";
import type { GiftDraft, GiftState } from "./types";
export const emptyDraft = (): GiftDraft => ({
  id: null,
  boxSkuId: null,
  cells: [],
  message: "",
  arriveOn: null,
  quantity: 1,
});
export const gift = model<GiftState>({
  choices: query({ initialData: null, queryFn: () => api.find() }),
  draft: emptyDraft(),
  isSaving: false,
  error: null,
});
