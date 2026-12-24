import { resolveActions } from "@/lib/utils";
export * from "./types";
import { find } from "./actions/find";
import { removeBox } from "./actions/remove-box";
import { saveBox } from "./actions/save-box";
import { setArrival } from "./actions/set-arrival";
import { setQuantity } from "./actions/set-quantity";
export const cart = resolveActions({
  find,
  setQuantity,
  saveBox,
  removeBox,
  setArrival,
});
