"use client";

import { useEffect, useState } from "react";
import { formatPtExpiryDate } from "@/lib/pt-expiry";
import type { PtLot } from "@/lib/pt-lots-server";

export function PtLotsPanel() {
  const [lots, setLots] = useState<PtLot[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void fetch("/api/studio/billing/pt-lots", { credentials: "include" })
      .then((r) => (r.ok ? r.json() : { lots: [] }))
      .then((d) => setLots(d.lots ?? []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return null;
  if (lots.length === 0) return null;

  return (
    <section className="mt-6 rounded-[12px] border border-[var(--border)] bg-white p-4">
      <h2 className="text-[14px] font-semibold text-ink">pt 有効期限（バッチ別）</h2>
      <p className="mt-1 text-[12px] text-slate-500">先に失効する pt から消費されます（FIFO）</p>
      <ul className="mt-3 space-y-2 text-[13px]">
        {lots.map((lot) => (
          <li key={lot.id} className="flex justify-between gap-4 border-b border-[#f0f0f0] pb-2 last:border-0">
            <span className="tabular-nums text-ink">{lot.remaining.toLocaleString()} / {lot.amount.toLocaleString()} pt</span>
            <span className="text-slate-500">失効 {formatPtExpiryDate(lot.expiresAt)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
