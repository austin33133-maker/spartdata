/**
 * Global promo config — marketing-facing; billing via New API Console.
 * USD prices: lib/pricing-global.ts
 */

import {
  PLANS_USD,
  planLocalPrice,
  formatLocalPrice,
  formatPricePerDay,
  type PlanId,
} from "./pricing-global";

export const PROMO = {
  /** First month on paid plans */
  memberFirstMonthOffPct: 40,
  /** Video generation vs list price */
  videoOffPct: 25,
  /** Extra pt on paid plan purchase (top-ups only; monthly grant is fixed in PLANS_USD) */
  bonusQuotaPct: 0,
  /** Referral grant per side (raw quota) */
  inviteBonusQuota: 10,
  flashSaleHours: 24,
} as const;

function buildPlanSale(id: PlanId) {
  const p = PLANS_USD[id];
  return {
    listUsd: p.listUsd,
    introUsd: p.introUsd,
    monthlyPt: p.monthlyPt,
    listJpy: planLocalPrice(id, "ja", false),
    saleJpy: planLocalPrice(id, "ja", true),
  };
}

export const PLAN_SALE = {
  creator: buildPlanSale("creator"),
  pro: buildPlanSale("pro"),
  studio: buildPlanSale("studio"),
} as const;

export function jpyPerDay(jpy: number, days = 30): number {
  return Math.round((jpy / days) * 100) / 100;
}

/** @deprecated Use formatLocalPrice from pricing-global */
export function formatJpy(n: number, locale = "ja"): string {
  return formatLocalPrice(n, locale, "JPY");
}

export function formatJpyPerDay(jpy: number, locale = "ja"): string {
  return `${formatJpy(Math.ceil(jpyPerDay(jpy)), locale)}/day`;
}

export function formatPlanIntroPrice(planId: PlanId, locale: string): string {
  return formatLocalPrice(planLocalPrice(planId, locale, true), locale);
}

export function formatPlanListPrice(planId: PlanId, locale: string): string {
  return formatLocalPrice(planLocalPrice(planId, locale, false), locale);
}

export function formatPlanPerDay(planId: PlanId, locale: string): string {
  return formatPricePerDay(PLANS_USD[planId].introUsd, locale);
}

/** Lowest member intro tier (Creator first month) */
export function lowestMemberDayPrice(locale = "ja"): string {
  return formatPlanPerDay("creator", locale);
}
