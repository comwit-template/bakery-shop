import { resolveActions } from "@/lib/utils";
import { find } from "./actions/find";
export * from "./types";
export const gift = resolveActions({ find });
