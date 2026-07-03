"use client";

import { Zap } from "lucide-react";
import type { TopupPack } from "@/lib/billing-catalog";
import { formatCatalogPrice } from "@/lib/billing-catalog";
import { cn } from "@/lib/utils";

export function TopupPackGrid({
  packs,
  selectedId,
  onSelect,
  locale = "ja",
}: {
  packs: TopupPack[];
  selectedId: string;
  onSelect: (id: string) => void;
  locale?: string;
}) {
  return (
    <div className="studio-topup-grid">
      {packs.map((pack) => {
        const active = pack.id === selectedId;
        return (
          <button
            key={pack.id}
            type="button"
            onClick={() => onSelect(pack.id)}
            className={cn("studio-topup-card", active && "studio-topup-card-active")}
          >
            {pack.badge && <span className="studio-topup-badge">{pack.badge}</span>}
            <div className="flex items-center gap-1.5">
              <Zap className="h-4 w-4 fill-orange-500 text-orange-500" />
              <span className="text-[13px] text-slate-500">Spart pt</span>
            </div>
            <p className="mt-2 text-[26px] font-bold tabular-nums text-ink">
              {pack.points.toLocaleString()}
            </p>
            <p className="mt-2 text-[16px] font-bold text-ink">{formatCatalogPrice(pack.priceJpy, locale)}</p>
            {pack.listJpy > pack.priceJpy && (
              <p className="text-[12px] text-slate-400 line-through">
                {formatCatalogPrice(pack.listJpy, locale)}
              </p>
            )}
          </button>
        );
      })}
    </div>
  );
}
