import { model, query } from "@comwit/state";
import { adminGift } from "@/services/admin/api/gift";
import type { DomainState } from "./types";
export const domain = model<DomainState>({
  data: query({ initialData: null, queryFn: () => adminGift.find() }),
  isSaving: false,
  error: null,
});
