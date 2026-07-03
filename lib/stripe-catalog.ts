/**
 * Stripe-ready billing catalog — derived from pricing-global USD anchor.
 * Checkout uses dynamic price_data until Stripe Price IDs are configured in Dashboard.
 */

import {
  FX_USD,
  PLANS_USD,
  PT_PER_USD,
  TOPUPS_USD,
  formatLocalPrice,
  localeToCurrency,
  usdToLocal,
  type PlanId,
  type SupportedCurrency,
} from "./pricing-global";

export type BillingSkuType = "plan" | "topup";

export interface BillingSku {
  type: BillingSkuType;
  id: string;
  lookupKey: string;
  name: string;
  description: string;
  usd: number;
  listUsd?: number;
  pt: number;
  recurring: boolean;
  /** Stripe Checkout currency (ISO 4217 lowercase) */
  currency: SupportedCurrency;
  /** Display amount in local currency */
  amountLocal: number;
  amountLocalFormatted: string;
  /** Stripe amount in smallest currency unit (cents / whole yen) */
  stripeUnitAmount: number;
}

export const STRIPE_SUPPORTED_CURRENCIES: SupportedCurrency[] = ["USD", "JPY", "EUR", "CNY", "KRW"];

const PLAN_LABELS: Record<PlanId, { name: string; description: string }> = {
  creator: { name: "Spart Standard VIP", description: "Monthly membership · first purchase" },
  pro: { name: "Spart Pro SVIP", description: "Monthly membership · priority queue & Agent" },
  studio: { name: "Spart Studio Team", description: "Monthly membership · team seats" },
};

/** Stripe smallest-currency-unit (USD/EUR cents; JPY/KRW/CNY whole units). */
export function toStripeUnitAmount(amountLocal: number, currency: SupportedCurrency): number {
  if (currency === "JPY" || currency === "KRW" || currency === "CNY") {
    return Math.round(amountLocal);
  }
  return Math.round(amountLocal * 100);
}

export function currencyForLocale(locale: string): SupportedCurrency {
  return localeToCurrency(locale);
}

export function buildPlanSku(planId: PlanId, locale: string, intro = true): BillingSku {
  const currency = currencyForLocale(locale);
  const plan = PLANS_USD[planId];
  const usd = intro ? plan.introUsd : plan.listUsd;
  const amountLocal = usdToLocal(usd, currency);
  const labels = PLAN_LABELS[planId];

  return {
    type: "plan",
    id: planId,
    lookupKey: `spart_plan_${planId}_${intro ? "intro" : "list"}`,
    name: labels.name,
    description: labels.description,
    usd,
    listUsd: intro ? plan.listUsd : undefined,
    pt: plan.monthlyPt,
    recurring: true,
    currency,
    amountLocal,
    amountLocalFormatted: formatLocalPrice(amountLocal, locale, currency),
    stripeUnitAmount: toStripeUnitAmount(amountLocal, currency),
  };
}

export function buildTopupSku(packId: string, locale: string): BillingSku | null {
  const pack = TOPUPS_USD.find((p) => p.id === packId);
  if (!pack) return null;
  const currency = currencyForLocale(locale);
  const amountLocal = usdToLocal(pack.usd, currency);

  return {
    type: "topup",
    id: pack.id,
    lookupKey: `spart_topup_${pack.id}`,
    name: `Spart pt · ${pack.pt.toLocaleString()}`,
    description: "Top-up pack · supplemental pt after monthly grant",
    usd: pack.usd,
    listUsd: pack.listUsd,
    pt: pack.pt,
    recurring: false,
    currency,
    amountLocal,
    amountLocalFormatted: formatLocalPrice(amountLocal, locale, currency),
    stripeUnitAmount: toStripeUnitAmount(amountLocal, currency),
  };
}

export function getBillingCatalog(locale: string) {
  const currency = currencyForLocale(locale);
  return {
    anchor: `${PT_PER_USD} pt = $1 USD`,
    currency,
    fxUsd: FX_USD[currency],
    plans: (["creator", "pro", "studio"] as PlanId[]).map((id) => ({
      intro: buildPlanSku(id, locale, true),
      list: buildPlanSku(id, locale, false),
    })),
    topups: TOPUPS_USD.map((p) => buildTopupSku(p.id, locale)!),
    stripeEnabled: Boolean(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY),
  };
}

export function resolveBillingSku(
  type: BillingSkuType,
  id: string,
  locale: string
): BillingSku | null {
  if (type === "plan") return buildPlanSku(id as PlanId, locale, true);
  if (type === "topup") return buildTopupSku(id, locale);
  return null;
}
