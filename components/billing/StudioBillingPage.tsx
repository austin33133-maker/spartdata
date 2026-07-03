"use client";

import Link from "next/link";
import { PlatformShell } from "@/components/platform";
import { BillingUserHeader } from "./BillingUserHeader";
import { StudioBillingRecords } from "./StudioBillingRecords";
import { PtLotsPanel } from "./PtLotsPanel";
import { LEGAL } from "@/lib/legal-config";

export function StudioBillingPage() {
  return (
    <PlatformShell showCreationDock={false}>
      <div className="studio-billing-page">
        <BillingUserHeader />
        <h1 className="mt-6 text-[18px] font-semibold text-ink">請求・消費記録</h1>
        <p className="mt-1 text-[13px] text-slate-500">
          購入 pt の有効期限は {LEGAL.ptExpiry}。
          <Link href="/tokushoho" className="text-hermes hover:underline">
            払い戻し条件
          </Link>
        </p>
        <PtLotsPanel />
        <div className="mt-4">
          <StudioBillingRecords />
        </div>
      </div>
    </PlatformShell>
  );
}
