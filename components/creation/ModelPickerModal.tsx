"use client";

import { X } from "lucide-react";
import type { PickerModel } from "@/lib/creation-models";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/lib/i18n";

interface ModelPickerModalProps {
  open: boolean;
  onClose: () => void;
  models: PickerModel[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function ModelPickerModal({ open, onClose, models, selectedId, onSelect }: ModelPickerModalProps) {
  const { t } = useTranslations();
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/30 p-4 backdrop-blur-[2px]">
      <div className="modal-shell flex max-h-[80vh] w-full max-w-2xl flex-col">
        <div className="flex items-center justify-between border-b border-[var(--border)] px-5 py-4">
          <h3 className="text-[15px] font-semibold tracking-tight text-ink">{t.creation.selectModel}</h3>
          <button type="button" onClick={onClose} className="btn-ghost min-h-[40px] min-w-[40px] p-2">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="grid max-h-[60vh] gap-3 overflow-y-auto p-4 sm:grid-cols-2">
          {models.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                onSelect(m.id);
                onClose();
              }}
              className={cn(
                "surface-panel flex gap-3 p-3 text-left transition duration-150 hover:border-hermes/30",
                selectedId === m.id && "border-hermes/40 bg-[var(--hermes-muted)] ring-1 ring-hermes/15"
              )}
            >
              <div className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--radius-button)] text-xs font-bold text-white", m.color)}>
                {m.name.slice(0, 2)}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-ink">{m.name}</p>
                <p className="mt-0.5 line-clamp-2 text-[12px] text-slate-500">{m.desc}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {m.badges.map((b) => (
                    <span key={b} className="rounded-md bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-medium text-slate-600">
                      {b}
                    </span>
                  ))}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
