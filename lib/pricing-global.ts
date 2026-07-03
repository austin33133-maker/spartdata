/**
 * Global pricing — USD is the single source of truth.
 * 100 pt = $1 USD; local prices are derived for display and checkout labels.
 */

export const PT_PER_USD = 100;

export type SupportedCurrency = "USD" | "JPY" | "EUR" | "CNY" | "KRW";

/** 1 USD in local currency (marketing rates — sync New API console periodically). */
export const FX_USD: Record<SupportedCurrency, number> = {
  USD: 1,
  JPY: 150,
  EUR: 0.92,
  CNY: 7.25,
  KRW: 1350,
};

/** Optional PPP adjustment; pt grants stay global. */
export const REGIONAL_FACTOR: Partial<Record<SupportedCurrency, number>> = {
  CNY: 0.95,
  KRW: 0.95,
};

export type PlanId = "creator" | "pro" | "studio";

export interface PlanUsd {
  listUsd: number;
  introUsd: number;
  monthlyPt: number;
}

/** Membership — first purchase funnel (d.design-style monthly card). */
export const PLANS_USD: Record<PlanId, PlanUsd> = {
  creator: { listUsd: 9.99, introUsd: 5.99, monthlyPt: 2400 },
  pro: { listUsd: 24.99, introUsd: 14.99, monthlyPt: 7200 },
  studio: { listUsd: 79.99, introUsd: 49.99, monthlyPt: 24000 },
};

export interface TopupUsd {
  id: string;
  usd: number;
  listUsd: number;
  pt: number;
  badge?: string;
}

/** Top-up packs — supplemental spend after monthly card. */
export const TOPUPS_USD: TopupUsd[] = [
  { id: "p3000", usd: 5.99, listUsd: 8.99, pt: 3000 },
  { id: "p8500", usd: 14.99, listUsd: 19.99, pt: 8500, badge: "热门" },
  { id: "p26000", usd: 44.99, listUsd: 59.99, pt: 26000 },
  { id: "p60000", usd: 89.99, listUsd: 119.99, pt: 60000 },
];

/** Model / usage pt costs — global, not regional. */
export const MODEL_COST_PT = {
  imageStandard: 4,
  imagePro: 8,
  image4k: 6,
  videoFast: 50,
  videoFlagship: 65,
  videoPremium: 70,
  chat1k: 1,
  loraTrain: 50,
} as const;

export function localeToCurrency(locale: string): SupportedCurrency {
  const l = locale.toLowerCase();
  if (l.startsWith("ja")) return "JPY";
  if (l.startsWith("zh")) return "CNY";
  if (l.startsWith("ko")) return "KRW";
  if (
    l.startsWith("de") ||
    l.startsWith("fr") ||
    l.startsWith("it") ||
    l.startsWith("es") ||
    l.startsWith("pt")
  ) {
    return "EUR";
  }
  return "USD";
}

export function psychRound(amount: number, currency: SupportedCurrency): number {
  if (currency === "JPY" || currency === "KRW") {
    return Math.max(10, Math.round(amount / 10) * 10);
  }
  if (currency === "CNY") {
    return Math.round(amount);
  }
  return Math.round(amount * 100) / 100;
}

export function usdToLocal(usd: number, currency: SupportedCurrency): number {
  const factor = REGIONAL_FACTOR[currency] ?? 1;
  return psychRound(usd * FX_USD[currency] * factor, currency);
}

export function ptToUsd(pt: number): number {
  return pt / PT_PER_USD;
}

export function usdToPt(usd: number): number {
  return Math.round(usd * PT_PER_USD);
}

export function formatLocalPrice(amount: number, locale: string, currency?: SupportedCurrency): string {
  const c = currency ?? localeToCurrency(locale);
  const formatted = amount.toLocaleString(locale, {
    maximumFractionDigits: c === "USD" || c === "EUR" ? 2 : 0,
  });
  if (c === "USD") return `$${formatted}`;
  if (c === "EUR") return `€${formatted}`;
  if (c === "KRW") return `₩${formatted}`;
  return `¥${formatted}`;
}

export function formatUsd(usd: number, locale = "en"): string {
  return formatLocalPrice(usd, locale, "USD");
}

export function formatPricePerDay(introUsd: number, locale: string, days = 30): string {
  const currency = localeToCurrency(locale);
  const local = usdToLocal(introUsd, currency);
  const perDay = Math.ceil(local / days);
  return `${formatLocalPrice(perDay, locale, currency)}/day`;
}

export function planLocalPrice(planId: PlanId, locale: string, intro = true): number {
  const plan = PLANS_USD[planId];
  return usdToLocal(intro ? plan.introUsd : plan.listUsd, localeToCurrency(locale));
}
