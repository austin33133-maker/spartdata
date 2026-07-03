"use client";



import { useMemo, useState } from "react";

import Link from "next/link";

import { PlatformShell } from "@/components/platform";

import { PricingComparison } from "@/components/platform/PricingComparison";

import { BillingUserHeader } from "./BillingUserHeader";

import { MembershipTierCards } from "./MembershipTierCards";

import { MembershipPurchasePanel } from "./PaymentQrPanel";

import { getMembershipTiers } from "@/lib/billing-catalog";

import { useTranslations } from "@/lib/i18n";

import { SpartPotato } from "@/components/brand/SpartPotato";



export function StudioMembershipPage() {

  const { locale, t } = useTranslations();

  const tiers = useMemo(() => getMembershipTiers(locale), [locale]);

  const [selectedId, setSelectedId] = useState("pro");

  const [seats, setSeats] = useState(1);



  const tier = tiers.find((ti) => ti.id === selectedId) ?? tiers[0];



  return (

    <PlatformShell showCreationDock={false}>

      <div className="studio-billing-page">

        <BillingUserHeader />



        <div className="mt-8 flex flex-col items-center rounded-[20px] border border-[#ebebeb] bg-gradient-to-b from-[#fffaf5] to-white px-6 py-8 text-center">

          <SpartPotato size="hero" href="/me/membership" />

          <p className="mt-4 text-[16px] font-semibold text-ink">{t.brand.product}</p>

          <p className="mt-1 max-w-md text-[13px] text-slate-500">{t.brand.subhead}</p>

        </div>



        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">

          <h1 className="text-[18px] font-semibold text-ink">{t.nav.member}</h1>

          <Link href="/me/billing" className="text-[13px] text-slate-500 hover:text-hermes">

            {t.nav.pricing}

          </Link>

        </div>



        <PricingComparison />



        <div className="mt-6 grid gap-6 xl:grid-cols-[1fr_340px]">

          <MembershipTierCards tiers={tiers} selectedId={selectedId} onSelect={setSelectedId} locale={locale} />

          <MembershipPurchasePanel tier={tier} seats={seats} onSeatsChange={setSeats} locale={locale} />

        </div>

      </div>

    </PlatformShell>

  );

}


