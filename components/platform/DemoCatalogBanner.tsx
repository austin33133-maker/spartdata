"use client";

import Link from "next/link";
import { Info } from "lucide-react";
import { useTranslations } from "@/lib/i18n";

interface DemoCatalogBannerProps {
  usingLiveModels?: boolean;
}

export function DemoCatalogBanner({ usingLiveModels }: DemoCatalogBannerProps) {
  const { t } = useTranslations();
  if (usingLiveModels) return null;

  const d = t.demoCatalog;

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl border border-amber-200/80 bg-amber-50/80 px-4 py-3 text-sm text-amber-900">
      <Info className="h-4 w-4 shrink-0" />
      <span>
        {d.prefix}
        <strong className="font-semibold">{d.demoLabel}</strong>
        {d.middle}
        <strong className="font-semibold">{d.liveLabel}</strong>
        {d.suffix}
      </span>
      <Link href="/login" className="ml-auto shrink-0 font-semibold text-hermes hover:underline">
        {d.login}
      </Link>
    </div>
  );
}
