"use client";

import { useEffect, useState } from "react";
import { Check, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import type { FlowStep } from "@/lib/agent-canvas-flow";
import { useTranslations } from "@/lib/i18n";
import type { StepAnswer } from "@/lib/use-agent-canvas";

interface AgentStepCardProps {
  step: FlowStep;
  stepIndex: number;
  totalSteps: number;
  answer?: StepAnswer;
  onSelect: (optionId: string) => void;
  onCustom: (text: string) => void;
  onPrev?: () => void;
  onNext: () => void;
  onAutoDecide: () => void;
  nextLabel?: string;
  showPrev?: boolean;
}

export function AgentStepCard({
  step,
  stepIndex,
  totalSteps,
  answer,
  onSelect,
  onCustom,
  onPrev,
  onNext,
  onAutoDecide,
  nextLabel,
  showPrev = true,
}: AgentStepCardProps) {
  const { t } = useTranslations();
  const [customOpen, setCustomOpen] = useState(Boolean(answer?.custom));
  const [customText, setCustomText] = useState(answer?.custom ?? "");

  const selected = answer?.optionId;
  const canNext = Boolean(selected || customText.trim());

  useEffect(() => {
    if (answer?.optionId || answer?.custom) return;
    const rec = step.options.find((o) => o.recommended) ?? step.options[0];
    if (rec) onSelect(rec.id);
    // Auto-pick recommended so 「下一步」 is never stuck disabled on first paint.
  }, [step.id, answer?.optionId, answer?.custom]);

  return (
    <div className="agent-step-card relative z-10">
      <div className="agent-step-card-head">
        <div className="flex items-center gap-2">
          <span className="agent-step-card-icon">◎</span>
          <span className="text-[13px] font-medium text-ink">{t.agent.stepTitle}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-slate-400">
            Step {stepIndex}/{totalSteps}
          </span>
          <div className="agent-step-progress">
            {Array.from({ length: totalSteps }).map((_, i) => (
              <span
                key={i}
                className={cn("agent-step-progress-seg", i < stepIndex && "agent-step-progress-seg-on")}
              />
            ))}
          </div>
        </div>
      </div>

      <h3 className="mt-4 text-[15px] font-semibold text-ink">{step.question}</h3>

      <ul className="mt-3 space-y-2">
        {step.options.map((opt) => {
          const active = selected === opt.id && !answer?.custom;
          return (
            <li key={opt.id}>
              <button
                type="button"
                onClick={() => {
                  onSelect(opt.id);
                  setCustomText("");
                  setCustomOpen(false);
                }}
                onPointerDown={(e) => e.stopPropagation()}
                className={cn("agent-step-option cursor-pointer", active && "agent-step-option-active")}
              >
                <span className="agent-step-radio">{active && <Check className="h-3 w-3" />}</span>
                <span className="min-w-0 flex-1 text-left">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="text-[14px] font-medium text-ink">{opt.label}</span>
                    {opt.recommended && (
                      <span className="rounded bg-[#eef4ff] px-1.5 py-0.5 text-[10px] font-medium text-[#3b6cff]">
                        {t.agent.recommended}
                      </span>
                    )}
                  </span>
                  {opt.description && (
                    <span className="mt-0.5 block text-[12px] leading-snug text-slate-500">
                      {opt.description}
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      {!customOpen ? (
        <button
          type="button"
          className="agent-step-custom-trigger"
          onClick={() => setCustomOpen(true)}
        >
          <Plus className="h-3.5 w-3.5" />
          {t.agent.customTrigger}
        </button>
      ) : (
        <input
          autoFocus
          value={customText}
          onChange={(e) => {
            setCustomText(e.target.value);
            if (e.target.value.trim()) {
              onCustom(e.target.value.trim());
            }
          }}
          placeholder={t.agent.customPlaceholder}
          className="agent-step-custom-input"
        />
      )}

      <div className="agent-step-card-foot sticky bottom-0 z-20 bg-white pt-4">
        <button type="button" className="agent-step-auto" onClick={onAutoDecide}>
          {t.agent.autoDecide}
        </button>
        <div className="flex gap-2">
          {showPrev && onPrev && (
            <button type="button" className="agent-step-btn-secondary" onClick={onPrev}>
              {t.agent.prev}
            </button>
          )}
          <button
            type="button"
            className="agent-step-btn-primary"
            disabled={!canNext}
            onClick={onNext}
          >
            {nextLabel ?? t.agent.next}
          </button>
        </div>
      </div>
    </div>
  );
}
