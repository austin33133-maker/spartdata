"use client";

import Link from "next/link";
import { Clock, ImageIcon, Layers } from "lucide-react";
import { useTranslations } from "@/lib/i18n";

const STAT_ICONS = [Clock, ImageIcon, Layers] as const;

export function TrustStrip() {
  const { t } = useTranslations();
  const stats = [
    { value: t.trust.timeValue, label: t.trust.timeLabel, Icon: STAT_ICONS[0] },
    { value: t.trust.resolutionValue, label: t.trust.resolutionLabel, Icon: STAT_ICONS[1] },
    { value: t.trust.worksValue, label: t.trust.worksLabel, Icon: STAT_ICONS[2] },
  ];

  return (
    <section className="mt-6 rounded-[var(--radius-surface)] border border-[var(--border)] bg-[var(--bg-muted)] px-5 py-5 md:px-8 md:py-6">
      <div className="grid gap-6 md:grid-cols-[1fr_auto] md:items-center">
        <div className="grid grid-cols-3 gap-3 md:gap-6">
          {stats.map(({ value, label, Icon }) => (
            <div key={label} className="text-center md:text-left">
              <div className="flex items-center justify-center gap-1.5 md:justify-start">
                <Icon className="hidden h-4 w-4 text-hermes md:block" />
                <span className="text-[22px] font-bold tabular-nums tracking-tight text-ink md:text-[28px]">
                  {value}
                </span>
              </div>
              <p className="mt-1 text-[11px] font-medium leading-snug text-slate-500 md:text-[12px]">{label}</p>
            </div>
          ))}
        </div>

        <div className="border-t border-[var(--border)] pt-4 md:border-l md:border-t-0 md:pl-8 md:pt-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">{t.trust.ecLabel}</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {t.trust.categories.map((cat) => (
              <Link
                key={cat}
                href="/inspiration"
                className="chip transition hover:bg-hermes-50 hover:text-hermes hover:ring-hermes/20"
              >
                {cat}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
