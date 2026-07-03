import type { VipPlan } from "./types";
import type { Translation } from "./i18n/types";
import {
  NEW_USER_QUOTA,
  DAILY_BONUS_QUOTA,
  USAGE_QUOTA,
  PLAN_QUOTA,
  QUOTA_PER_USD,
  approxCreativeImages,
  formatQuota,
  quotaToUsd,
} from "./quota";
import {
  PLAN_SALE,
  PROMO,
  formatPlanIntroPrice,
  formatPlanListPrice,
  formatPlanPerDay,
} from "./promotions";

export function getVipPlans(t: Translation, locale: string): VipPlan[] {
  const fq = (n: number) => formatQuota(n, locale);
  const saleTag = `${PROMO.memberFirstMonthOffPct}% OFF`;

  return [
    {
      id: "free",
      name: "Explorer",
      price: "¥0",
      period: "",
      credits: `${fq(DAILY_BONUS_QUOTA)} pt/day · login to claim`,
      videos: "—",
      features: [
        t.pricing.cols.action,
        "Standard queue",
        "WebUI",
        "New API trial",
      ],
    },
    {
      id: "creator",
      name: "Creator",
      price: formatPlanIntroPrice("creator", locale),
      listPrice: formatPlanListPrice("creator", locale),
      perDay: formatPlanPerDay("creator", locale),
      discountPct: PROMO.memberFirstMonthOffPct,
      saleBadge: saleTag,
      period: t.sale.firstMonth,
      credits: `${fq(PLAN_QUOTA.creator)} pt/mo`,
      videos: `~${approxCreativeImages(PLAN_QUOTA.creator)} images`,
      features: ["All public models", "10GB cloud", "Commercial license", "Email support"],
      resultQuote: t.planQuotes.creator,
    },
    {
      id: "pro",
      name: "Pro",
      price: formatPlanIntroPrice("pro", locale),
      listPrice: formatPlanListPrice("pro", locale),
      perDay: formatPlanPerDay("pro", locale),
      discountPct: PROMO.memberFirstMonthOffPct,
      saleBadge: saleTag,
      period: t.sale.firstMonth,
      credits: `${fq(PLAN_QUOTA.pro)} pt/mo`,
      videos: `~${approxCreativeImages(PLAN_QUOTA.pro)} images`,
      features: ["Member models", "Priority queue", "LoRA training", "4K output", "Commercial"],
      highlight: true,
      resultQuote: t.planQuotes.pro,
    },
    {
      id: "studio",
      name: "Studio",
      price: formatPlanIntroPrice("studio", locale),
      listPrice: formatPlanListPrice("studio", locale),
      perDay: formatPlanPerDay("studio", locale),
      discountPct: PROMO.memberFirstMonthOffPct,
      saleBadge: saleTag,
      period: t.sale.firstMonth,
      credits: `${fq(PLAN_QUOTA.studio)} pt/mo`,
      videos: "5 concurrent · Team",
      features: ["All workflows", "ComfyUI cloud", "Shared API quota", "Dedicated support"],
      resultQuote: t.planQuotes.studio,
    },
    {
      id: "enterprise",
      name: "Enterprise",
      price: t.pricing.contact,
      period: "",
      credits: "Custom · SLA 99.9%",
      videos: "On-prem available",
      features: ["Team admin", "Invoicing", "Private models", "Tokyo / Singapore"],
    },
  ];
}

export function getPricingUsage(locale: string) {
  const fq = (n: number) => `${formatQuota(n, locale)} pt`;
  const usd = (n: number) => `≈ $${quotaToUsd(n).toFixed(2)}`;
  const videoCost = Math.round(USAGE_QUOTA.videoShort * (1 - PROMO.videoOffPct / 100));
  return [
    { action: "Standard image 1024×1024", cost: fq(USAGE_QUOTA.imageStd), usd: usd(USAGE_QUOTA.imageStd) },
    { action: "4K / retouch", cost: fq(USAGE_QUOTA.image4k), usd: usd(USAGE_QUOTA.image4k) },
    {
      action: `Short video 5–10s (${PROMO.videoOffPct}% OFF)`,
      cost: fq(videoCost),
      usd: usd(videoCost),
      sale: true,
    },
    { action: "AI chat 1K tokens", cost: fq(USAGE_QUOTA.chat1k), usd: usd(USAGE_QUOTA.chat1k) },
    { action: "LoRA training 1 run", cost: fq(USAGE_QUOTA.loraTrain), usd: usd(USAGE_QUOTA.loraTrain) },
    { action: "API call", cost: "Model cost + 15%", usd: "See Console" },
  ];
}

export { QUOTA_PER_USD, NEW_USER_QUOTA, DAILY_BONUS_QUOTA, USAGE_QUOTA, PROMO, PLAN_SALE };
export { PLANS_USD, TOPUPS_USD, PT_PER_USD, MODEL_COST_PT } from "./pricing-global";
