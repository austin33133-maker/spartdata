import type { LocaleCode } from "./i18n/types";

/** Regional hero showcase — same UI, locale-specific featured work. */
const FEATURED_BY_LOCALE: Partial<Record<LocaleCode, string>> = {
  ja: "w-product1",
  "zh-CN": "w-cosmetics",
  "zh-TW": "w-cosmetics",
  ko: "w-fashion2",
  en: "w-sneaker",
  es: "w-food",
  fr: "w-fashion1",
  de: "w-arch",
  it: "w-fashion1",
  "pt-BR": "w-food",
  ru: "w-illust",
};

const EU_LOCALES = new Set<LocaleCode>(["fr", "de", "it", "es", "ru", "pt-BR"]);

export function regionalFeaturedId(locale: LocaleCode): string {
  if (FEATURED_BY_LOCALE[locale]) return FEATURED_BY_LOCALE[locale]!;
  if (EU_LOCALES.has(locale)) return "w-fashion1";
  return "w-product1";
}
