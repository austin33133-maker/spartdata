import type { HomeTab } from "./types";

/** Stable keys aligned with t.filters.inspire order */
export const INSPIRE_CATEGORY_KEYS = [
  "all",
  "ec",
  "fashion",
  "photo",
  "anime",
  "illustration",
  "graphic",
  "architecture",
] as const;

export type InspireCategoryKey = (typeof INSPIRE_CATEGORY_KEYS)[number];

export function inspireKeyFromIndex(index: number): InspireCategoryKey {
  return INSPIRE_CATEGORY_KEYS[index] ?? "all";
}
