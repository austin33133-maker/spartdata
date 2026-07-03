"use client";

import { useTranslations } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function PricingComparison() {
  const { t } = useTranslations();
  const c = t.pricingCompare;
  const rows = [
    { key: "outsource", data: c.rowOutsource, highlight: false },
    { key: "freelance", data: c.rowFreelance, highlight: false },
    { key: "spart", data: c.rowSpart, highlight: true },
  ] as const;

  return (
    <section className="mt-10 overflow-hidden rounded-[16px] border border-[var(--border)] bg-white shadow-premium">
      <div className="border-b border-[var(--border)] px-6 py-6 md:px-8">
        <h2 className="text-xl font-bold tracking-tight text-ink md:text-2xl">{c.title}</h2>
        <p className="mt-2 text-sm text-slate-500">{c.subtitle}</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[520px] text-sm">
          <thead>
            <tr className="border-b border-[var(--border)] bg-[#fafafa] text-left text-[11px] uppercase tracking-wider text-slate-500">
              <th className="px-6 py-3 font-semibold md:px-8">{c.colMethod}</th>
              <th className="px-4 py-3 font-semibold">{c.colCost}</th>
              <th className="px-6 py-3 font-semibold md:px-8">{c.colTime}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ key, data, highlight }) => (
              <tr
                key={key}
                className={cn(
                  "border-b border-[#f0f2f5] last:border-0",
                  highlight && "bg-hermes-50/60"
                )}
              >
                <td className="px-6 py-4 font-medium text-ink md:px-8">
                  {data.method}
                  {highlight && (
                    <span className="ml-2 rounded-full bg-hermes px-2 py-0.5 text-[10px] font-bold text-white">
                      {c.spartBadge}
                    </span>
                  )}
                </td>
                <td className={cn("px-4 py-4 tabular-nums", highlight ? "font-bold text-hermes" : "text-slate-600")}>
                  {data.cost}
                </td>
                <td className={cn("px-6 py-4 md:px-8", highlight ? "font-semibold text-ink" : "text-slate-500")}>
                  {data.time}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
