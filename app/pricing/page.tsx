import type { Metadata } from "next";
import Link from "next/link";
import { SocialProofStrip } from "@/components/platform/SocialProofStrip";
import { StudioMarketingPage } from "@/components/studio/StudioMarketingPage";
import { LEGAL } from "@/lib/legal-config";
import { PLAN_SALE, formatPlanIntroPrice, formatPlanListPrice, formatPlanPerDay } from "@/lib/promotions";
import { PLANS_USD, type PlanId } from "@/lib/pricing-global";
import { pageMetadata } from "@/lib/site-metadata";

export const metadata: Metadata = pageMetadata(
  "/pricing",
  "料金 · Spart Data",
  "Creator / Pro / Studio プラン。pt 有効期限180日。Stripe 決済。"
);

export default function PricingPage() {
  const tiers = [
    { id: "creator", name: "Creator", plan: PLANS_USD.creator, ...PLAN_SALE.creator },
    { id: "pro", name: "Pro", plan: PLANS_USD.pro, ...PLAN_SALE.pro },
    { id: "studio", name: "Studio", plan: PLANS_USD.studio, ...PLAN_SALE.studio },
  ] as const;
  const locale = "ja";

  return (
    <StudioMarketingPage title="料金プラン">
      <p>
        100 pt = $1 USD · 月額プランおよび pt 加油包は
        <strong className="text-ink"> 有効期限 {LEGAL.ptExpiry}</strong>
        。決済・残高管理は
        <Link href="/me/topup" className="text-hermes hover:underline">
          会員センター
        </Link>
        から行えます（クレジットカード / Stripe）。
      </p>

      <div className="not-prose mt-4 rounded-[12px] border border-[var(--border)] bg-[#fafafa] p-4 text-[13px] text-slate-600">
        <p className="font-semibold text-ink">法人のお客様へ</p>
        <p className="mt-1">{LEGAL.invoiceNumber}</p>
      </div>

      <div className="not-prose mt-6 grid gap-4 sm:grid-cols-3">
        {tiers.map((t) => (
          <div key={t.id} className="rounded-[16px] border border-[var(--border)] bg-white p-5 shadow-premium">
            <p className="text-[13px] font-semibold uppercase tracking-wide text-hermes">{t.name}</p>
            <p className="mt-2 text-[22px] font-bold text-ink">{formatPlanIntroPrice(t.id as PlanId, locale)}</p>
            <p className="text-[12px] text-slate-400 line-through">{formatPlanListPrice(t.id as PlanId, locale)}</p>
            <p className="mt-1 text-[12px] text-slate-500">
              {t.plan.monthlyPt.toLocaleString()} pt/mo · {formatPlanPerDay(t.id as PlanId, locale)}
            </p>
            <p className="mt-2 text-[11px] text-slate-400">pt 有効期限：{LEGAL.ptExpiry}</p>
          </div>
        ))}
      </div>

      <p className="mt-6">
        <Link href="/me/membership" className="btn-primary inline-flex px-6 py-2.5 text-[13px]">
          会員プランを見る
        </Link>
        {" · "}
        <Link href="/tokushoho" className="text-hermes hover:underline text-[13px]">
          特定商取引法表記
        </Link>
      </p>

      <div className="not-prose">
        <SocialProofStrip variant="pricing" />
      </div>
    </StudioMarketingPage>
  );
}
