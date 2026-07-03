"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PlatformShell } from "@/components/platform";
import { BillingUserHeader } from "./BillingUserHeader";
import { TopupPackGrid } from "./TopupPackGrid";
import { TopupPaymentPanel } from "./PaymentQrPanel";
import { getTopupPacks } from "@/lib/billing-catalog";
import { LEGAL } from "@/lib/legal-config";
import { useTranslations } from "@/lib/i18n";

export function StudioTopupPage() {
  const { locale } = useTranslations();
  const packs = useMemo(() => getTopupPacks(locale), [locale]);
  const [selectedId, setSelectedId] = useState(packs[1]?.id ?? packs[0].id);
  const pack = packs.find((p) => p.id === selectedId) ?? packs[0];

  return (
    <PlatformShell showCreationDock={false}>
      <div className="studio-billing-page">
        <BillingUserHeader showMembershipLink />

        <h1 className="mt-6 text-[18px] font-semibold text-ink">pt 加油包</h1>
        <p className="mt-2 max-w-xl text-[13px] text-slate-500">
          月額 pt 消尽後に購入できます。有効期限は <strong>{LEGAL.ptExpiry}</strong>。
          <Link href="/me/membership" className="text-hermes hover:underline">
            月額プラン
          </Link>
          もご検討ください · 100 pt = $1 USD
        </p>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
          <TopupPackGrid packs={packs} selectedId={selectedId} onSelect={setSelectedId} locale={locale} />
          <TopupPaymentPanel pack={pack} locale={locale} />
        </div>
      </div>
    </PlatformShell>
  );
}
