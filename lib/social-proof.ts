import socialProofData from "@/data/social-proof.json";
import type { LocaleCode } from "./i18n/types";

type LocalizedString = Partial<Record<LocaleCode | "en", string>> & Record<string, string>;

function pickLocalized(map: LocalizedString, locale: LocaleCode): string {
  return map[locale] ?? map.en ?? map["zh-CN"] ?? Object.values(map)[0] ?? "";
}

export interface SocialProofMetric {
  value: string;
  label: string;
}

export interface SocialProofTestimonial {
  id: string;
  quote: string;
  role: string;
}

export interface SocialProofContent {
  platforms: string[];
  metrics: SocialProofMetric[];
  testimonials: SocialProofTestimonial[];
}

export function getSocialProof(locale: LocaleCode): SocialProofContent {
  const raw = socialProofData;
  return {
    platforms: raw.platforms,
    metrics: raw.metrics.map((m) => ({
      value: m.value,
      label: pickLocalized(m.label as LocalizedString, locale),
    })),
    testimonials: raw.testimonials.map((t) => ({
      id: t.id,
      quote: pickLocalized(t.quote as LocalizedString, locale),
      role: pickLocalized(t.role as LocalizedString, locale),
    })),
  };
}
