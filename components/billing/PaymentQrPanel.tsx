"use client";



import { useMemo } from "react";
import { StripeCheckoutButton } from "./StripeCheckoutButton";

import { billingTopupUrl } from "@/lib/billing-routes";

import { formatCatalogPrice } from "@/lib/billing-catalog";

import type { MembershipTier, TopupPack } from "@/lib/billing-catalog";



function qrUrl(target: string): string {

  return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=8&data=${encodeURIComponent(target)}`;

}



export function PaymentQrPanel({

  title,

  priceJpy,

  discountLabel,

  note = "QR で Spart チャージセンターを開く · 決済完了後 pt が付与されます",
  locale = "ja",
  periodLabel = "/ 月（标价）",
  stripeSku,
}: {
  title: string;
  priceJpy: number;
  discountLabel?: string;
  payPath?: string;
  note?: string;
  locale?: string;
  periodLabel?: string;
  stripeSku?: { type: "plan" | "topup"; id: string };
}) {

  const payUrl = useMemo(() => {

    if (typeof window === "undefined") return "https://www.spartdata.com/console/topup";

    return `${window.location.origin}${billingTopupUrl()}`;

  }, []);



  const topupHref = billingTopupUrl();



  return (

    <div className="studio-pay-panel">

      <p className="text-[14px] font-semibold text-ink">{title}</p>



      <div className="mt-4 flex items-end gap-2">

        <span className="text-[28px] font-bold tabular-nums text-hermes">

          {formatCatalogPrice(priceJpy, locale)}

        </span>

        {periodLabel ? (
          <span className="pb-1 text-[13px] text-slate-400">{periodLabel}</span>
        ) : null}

        {discountLabel && (

          <span className="mb-1 rounded-full bg-[#fff4ed] px-2 py-0.5 text-[11px] font-medium text-hermes">

            {discountLabel}

          </span>

        )}

      </div>



      <div className="studio-pay-qr-wrap">

        <p className="mb-3 text-center text-[11px] text-slate-400">{note}</p>

        {/* eslint-disable-next-line @next/next/no-img-element */}

        <img src={qrUrl(payUrl)} alt="チャージセンター QR" className="mx-auto h-[168px] w-[168px] rounded-[8px] bg-white" />

        <p className="mt-3 text-center text-[11px] text-slate-400">

          API と残高共有 · New API 決済で利用可能な方式

        </p>

      </div>



      <div className="mt-4 flex flex-wrap gap-2">
        {stripeSku && (
          <StripeCheckoutButton
            type={stripeSku.type}
            skuId={stripeSku.id}
            locale={locale}
            label="Stripe · 多通貨"
            className="btn-primary w-full text-center text-[13px]"
          />
        )}

        <a href={topupHref} className="btn-primary flex-1 text-center text-[13px]">
          チャージセンターへ
        </a>

        <a
          href={topupHref}
          target="_blank"
          rel="noopener noreferrer"
          className="studio-billing-ghost flex-1 text-center"
        >
          新しいウィンドウ
        </a>

      </div>



      <div className="mt-3 flex flex-wrap gap-2">

        <a href="mailto:contact@spartdata.com" className="studio-billing-ghost flex-1 text-center text-[12px]">
          法人・お問い合わせ
        </a>

      </div>

    </div>

  );

}



const PLAN_STRIPE_ID: Record<string, "creator" | "pro" | "studio"> = {
  standard: "creator",
  pro: "pro",
  team: "studio",
};

export function MembershipPurchasePanel({

  tier,

  seats,

  onSeatsChange,
  locale = "ja",
}: {
  tier: MembershipTier;
  seats: number;
  onSeatsChange: (n: number) => void;
  locale?: string;
}) {

  const total = Math.round(tier.priceJpy * seats);



  return (

    <div className="studio-pay-panel">

      <p className="text-[14px] font-semibold text-ink">

        购买{tier.team ? "团队" : ""}会员

      </p>



      <div className="mt-4 space-y-3">

        <div className="flex items-center justify-between text-[13px]">

          <span className="text-slate-500">席位</span>

          <div className="flex items-center gap-2">

            <button

              type="button"

              className="studio-stepper-btn"

              onClick={() => onSeatsChange(Math.max(1, seats - 1))}

            >

              −

            </button>

            <span className="w-8 text-center font-semibold tabular-nums">{seats}</span>

            <button

              type="button"

              className="studio-stepper-btn"

              onClick={() => onSeatsChange(seats + 1)}

            >

              +

            </button>

          </div>

        </div>

        <p className="text-[11px] text-slate-400">

          选定套餐后于充值中心完成支付，会员权益与 pt 一并生效

        </p>

      </div>



      <PaymentQrPanel

        title={tier.name}

        priceJpy={total}

        discountLabel={tier.listJpy ? `已减 ${formatCatalogPrice(Math.max(0, tier.listJpy - tier.priceJpy), locale)}` : undefined}
        locale={locale}
        stripeSku={{ type: "plan", id: PLAN_STRIPE_ID[tier.id] ?? "creator" }}
      />

    </div>

  );

}



export function TopupPaymentPanel({ pack, locale = "ja" }: { pack: TopupPack; locale?: string }) {
  const saved = pack.listJpy - pack.priceJpy;

  return (
    <PaymentQrPanel
      title={`Spart 加油包 · ${pack.points.toLocaleString()} pt`}
      priceJpy={pack.priceJpy}
      discountLabel={saved > 0 ? `已减 ${formatCatalogPrice(saved, locale)}` : undefined}
      note="QR でチャージセンターを開く · pt パックを選択して決済"
      locale={locale}
      periodLabel=""
      stripeSku={{ type: "topup", id: pack.id }}
    />
  );
}

