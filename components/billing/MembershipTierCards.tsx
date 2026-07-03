"use client";

import { Check } from "lucide-react";
import type { MembershipTier } from "@/lib/billing-catalog";
import { formatCatalogPrice } from "@/lib/billing-catalog";
import { cn } from "@/lib/utils";

export function MembershipTierCards({
  tiers,
  selectedId,
  onSelect,
  locale = "ja",
}: {
  tiers: MembershipTier[];
  selectedId: string;
  onSelect: (id: string) => void;
  locale?: string;
}) {
  return (
    <div className="studio-tier-grid">
      {tiers.map((tier) => {
        const active = tier.id === selectedId;
        return (
          <button
            key={tier.id}
            type="button"
            onClick={() => onSelect(tier.id)}
            className={cn(
              "studio-tier-card text-left",
              active && "studio-tier-card-active",
              tier.highlight && "studio-tier-card-highlight"
            )}
          >
            {active && <span className="studio-tier-check">✓</span>}
            <p className="text-[13px] font-semibold text-ink">{tier.name}</p>
            <p className="mt-0.5 text-[11px] text-slate-400">{tier.subtitle}</p>
            <p className="mt-3 text-[22px] font-bold tabular-nums text-ink">
              {formatCatalogPrice(tier.priceJpy, locale)}
              <span className="text-[12px] font-normal text-slate-400">/月</span>
            </p>
            {tier.listJpy && tier.listJpy > tier.priceJpy && (
              <p className="text-[11px] text-slate-400 line-through">
                {formatCatalogPrice(tier.listJpy, locale)}/月
              </p>
            )}

            <div className="studio-tier-gift">
              每月赠送 {tier.monthlyPoints.toLocaleString()} pt
            </div>

            <ul className="mt-4 space-y-2">
              {tier.features.map((f) => (
                <li key={f} className="flex items-start gap-2 text-[12px] text-slate-600">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-hermes" />
                  {f}
                </li>
              ))}
            </ul>
          </button>
        );
      })}
    </div>
  );
}
