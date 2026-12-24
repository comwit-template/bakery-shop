import { resolveActions } from "@/lib/utils";
import { find } from "./actions/find";
import { save } from "./actions/save";
export * from "./types";
export const adminGift = resolveActions({ find, save });
