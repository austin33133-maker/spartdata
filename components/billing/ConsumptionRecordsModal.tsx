"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { StudioBillingRecords } from "./StudioBillingRecords";

/** d.design 式消费记录弹窗 — 订单 + Spart pt 明细 */
export function ConsumptionRecordsModal({
  open,
  onClose,
  initialTab = "quota",
}: {
  open: boolean;
  onClose: () => void;
  initialTab?: "orders" | "quota";
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="studio-billing-modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="studio-billing-modal"
        role="dialog"
        aria-modal="true"
        aria-label="消费记录"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="studio-billing-modal-head">
          <div>
            <h2 className="text-[16px] font-semibold text-ink">消费记录</h2>
            <p className="mt-0.5 text-[12px] text-slate-500">每一笔 Spart pt 消耗与充值，清清楚楚</p>
          </div>
          <button type="button" className="studio-billing-modal-close" onClick={onClose} aria-label="关闭">
            <X className="h-4 w-4" />
          </button>
        </div>
        <StudioBillingRecords initialTab={initialTab} variant="modal" />
      </div>
    </div>
  );
}
