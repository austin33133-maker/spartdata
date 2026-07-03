import { PLAN_SALE } from "./promotions";
import {
  TOPUPS_USD,
  PLANS_USD,
  formatLocalPrice,
  localeToCurrency,
  usdToLocal,
  type PlanId,
} from "./pricing-global";
import { formatQuota } from "./quota";

export interface TopupPack {
  id: string;
  points: number;
  priceUsd: number;
  listUsd: number;
  /** Local display amount (legacy field name) */
  priceJpy: number;
  listJpy: number;
  badge?: string;
}

export interface MembershipTier {
  id: string;
  name: string;
  subtitle: string;
  priceUsd: number;
  listUsd?: number;
  priceJpy: number;
  listJpy?: number;
  monthlyPoints: number;
  highlight?: boolean;
  team?: boolean;
  features: string[];
}

const PLAN_TIER_MAP: Record<string, PlanId> = {
  standard: "creator",
  pro: "pro",
  team: "studio",
};

export function getTopupPacks(locale = "ja"): TopupPack[] {
  const currency = localeToCurrency(locale);
  return TOPUPS_USD.map((t) => ({
    id: t.id,
    points: t.pt,
    priceUsd: t.usd,
    listUsd: t.listUsd,
    priceJpy: usdToLocal(t.usd, currency),
    listJpy: usdToLocal(t.listUsd, currency),
    badge: t.badge,
  }));
}

/** @deprecated Use getTopupPacks(locale) */
export const TOPUP_PACKS: TopupPack[] = getTopupPacks("ja");

export function getMembershipTiers(locale = "zh-CN"): MembershipTier[] {
  const fq = (n: number) => formatQuota(n, locale);
  const currency = localeToCurrency(locale);

  const tier = (
    id: string,
    planId: PlanId,
    name: string,
    subtitle: string,
    extra: Partial<MembershipTier>
  ): MembershipTier => {
    const plan = PLANS_USD[planId];
    return {
      id,
      name,
      subtitle,
      priceUsd: plan.introUsd,
      listUsd: plan.listUsd,
      priceJpy: usdToLocal(plan.introUsd, currency),
      listJpy: usdToLocal(plan.listUsd, currency),
      monthlyPoints: plan.monthlyPt,
      features: extra.features ?? [],
      ...extra,
    };
  };

  return [
    tier("standard", "creator", "标准版 VIP", "个人创作者 · 月卡首购", {
      features: [
        `每月赠送 ${fq(PLANS_USD.creator.monthlyPt)} pt（≈ $${(PLANS_USD.creator.monthlyPt / 100).toFixed(0)} 面值）`,
        "全部公开模型",
        "标准队列",
        "10GB 云存储",
        "商用授权",
      ],
    }),
    tier("pro", "pro", "专业版 SVIP", "高频创作", {
      highlight: true,
      features: [
        `每月赠送 ${fq(PLANS_USD.pro.monthlyPt)} pt`,
        "会员专属模型",
        "优先队列",
        "LoRA 训练",
        "4K 输出",
        "Design Agent",
      ],
    }),
    tier("team", "studio", "团队版 VIP", "多人协作", {
      team: true,
      features: [
        `每月赠送 ${fq(PLANS_USD.studio.monthlyPt)} pt`,
        "团队成员管理",
        "共享资产库",
        "1TB 云存储",
        "ComfyUI 云端",
        "专属客服",
      ],
    }),
  ];
}

export function formatJpyPrice(n: number, locale = "zh-CN"): string {
  return formatCatalogPrice(n, locale);
}

export function formatCatalogPrice(n: number, locale = "zh-CN"): string {
  return formatLocalPrice(n, locale);
}

export function formatPlanUsdHint(planId: PlanId, locale: string): string {
  const intro = PLANS_USD[planId].introUsd;
  if (localeToCurrency(locale) === "USD") return "";
  return `≈ $${intro.toFixed(2)}`;
}

export { PLAN_SALE, PLAN_TIER_MAP };
