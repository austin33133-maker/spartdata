"use client";

import type { AgentFlow } from "@/lib/agent-canvas-flow";
import { optionLabel } from "@/lib/agent-canvas-flow";
import { useTranslations } from "@/lib/i18n";
import type { StepAnswer } from "@/lib/use-agent-canvas";

export function AgentConfirmCard({
  flow,
  answers,
  onPrev,
  onConfirm,
}: {
  flow: AgentFlow;
  answers: Record<string, StepAnswer>;
  onPrev: () => void;
  onConfirm: () => void;
}) {
  const { t } = useTranslations();

  return (
    <div className="agent-step-card">
      <div className="agent-step-card-head">
        <div className="flex items-center gap-2">
          <span className="agent-step-card-icon">◎</span>
          <span className="text-[13px] font-medium text-ink">{t.agent.confirmTitle}</span>
        </div>
        <span className="text-[11px] text-slate-400">
          Step {flow.steps.length}/{flow.steps.length}
        </span>
      </div>

      <p className="mt-4 text-[14px] text-slate-600">{t.agent.confirmDesc}</p>

      <dl className="mt-4 space-y-3">
        {flow.steps.map((step) => {
          const ans = answers[step.id];
          if (!ans) return null;
          return (
            <div key={step.id} className="flex gap-3 text-[13px]">
              <dt className="w-28 shrink-0 text-slate-400">{step.question.replace(/[？?]$/, "")}</dt>
              <dd className="font-medium text-ink">
                {optionLabel(step, ans.optionId, ans.custom)}
              </dd>
            </div>
          );
        })}
      </dl>

      <div className="agent-step-card-foot">
        <span className="text-[12px] text-slate-400">{t.agent.autoDecide}</span>
        <div className="flex gap-2">
          <button type="button" className="agent-step-btn-secondary" onClick={onPrev}>
            {t.agent.confirmPrev}
          </button>
          <button type="button" className="agent-step-btn-primary" onClick={onConfirm}>
            {t.agent.confirmOk}
          </button>
        </div>
      </div>
    </div>
  );
}
