import { action } from "@comwit/state";
import { mutate } from "@/lib/commerce-state";
import type { GiftSettings } from "@/lib/commerce";
import { adminGift } from "@/services/admin/api/gift";
import { domain } from "../model";
import type { DomainActions } from "../types";
export const manageActions = action<DomainActions>(({ state }) => {
  class ManageActions {
    private model = state(domain);
    async refresh() {
      await this.model.data.refetch();
    }
    async save(settings: GiftSettings) {
      await mutate(
        this.model,
        async () => {
          await adminGift.save(settings);
          await this.refresh();
        },
        "선물 상자 설정을 저장했습니다.",
      );
    }
  }
  return new ManageActions();
});
