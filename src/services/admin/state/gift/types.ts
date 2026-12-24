import type { Query } from "@comwit/state";
import type { GiftSettings } from "@/lib/commerce";
export type DomainState = {
  data: Query<GiftSettings | null>;
  isSaving: boolean;
  error: string | null;
};
export type DomainActions = {
  refresh(): Promise<void>;
  save(settings: GiftSettings): Promise<void>;
};
