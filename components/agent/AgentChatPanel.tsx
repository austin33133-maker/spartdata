"use client";

import { SpartPotato } from "@/components/brand/SpartPotato";
import type { AgentSkillEntry } from "@/lib/agent-skills-catalog";
import type { AgentFlow } from "@/lib/agent-canvas-flow";
import { useTranslations } from "@/lib/i18n";
import type { AgentGenerationState, StepAnswer } from "@/lib/use-agent-canvas";
import { AgentConfirmCard } from "./AgentConfirmCard";
import { AgentGenerationSlots } from "./AgentGenerationSlots";
import { AgentStepCard } from "./AgentStepCard";
import { cn } from "@/lib/utils";

function expertTitle(flow: AgentFlow, t: ReturnType<typeof useTranslations>["t"]): string {
  if (flow.agentName) return flow.agentName;
  if (flow.id === "logo") return t.agent.logoExpertTitle;
  if (flow.id === "video") return t.agent.videoExpertTitle;
  return t.agent.imageExpertTitle;
}

function introText(flow: AgentFlow, prompt: string, t: ReturnType<typeof useTranslations>["t"]): string {
  if (flow.intro) return flow.intro(prompt);
  if (flow.directGenerate) return t.agent.introLogo;
  if (flow.id === "video") {
    return `${t.agent.introVideo}「${prompt.slice(0, 80)}${prompt.length > 80 ? "…" : ""}」`;
  }
  return `${t.agent.introImage}「${prompt.slice(0, 80)}${prompt.length > 80 ? "…" : ""}」`;
}

/** Agent 分步对话 — 桌面嵌于左侧栏；小屏为浮层 */
export function AgentChatPanel({
  open,
  session,
  flow,
  userName,
  activeSkill,
  onAccept,
  onSelectAnswer,
  onCustomAnswer,
  onPrev,
  onNext,
  onAutoDecide,
  onConfirm,
  embedded = false,
  mobile = false,
}: {
  open: boolean;
  session: {
    prompt: string;
    step: number;
    agentAccepted: boolean;
    confirmed: boolean;
    answers: Record<string, StepAnswer>;
    generation?: AgentGenerationState;
  };
  flow: AgentFlow;
  userName: string;
  activeSkill?: AgentSkillEntry;
  onAccept?: () => void;
  onSelectAnswer: (stepId: string, optionId: string) => void;
  onCustomAnswer: (stepId: string, text: string) => void;
  onPrev?: () => void;
  onNext: () => void;
  onAutoDecide: () => void;
  onConfirm: () => void;
  embedded?: boolean;
  mobile?: boolean;
}) {
  const { t } = useTranslations();
  const totalSteps = flow.steps.length;
  const isConfirmStep = totalSteps > 0 && session.step > totalSteps;
  const currentStep = flow.steps[session.step - 1];
  const title = expertTitle(flow, t);

  if (!open && !embedded) return null;
  if (mobile && !open) return null;

  const panelClass = cn(
    "agent-chat-panel",
    open && "agent-chat-panel-open",
    embedded && "agent-chat-panel-embedded",
    mobile && "agent-chat-panel-overlay"
  );

  const welcome = (
    <div className="agent-msg agent-msg-agent agent-chat-panel-msg">
      <div className="agent-avatar">
        <SpartPotato size="sm" />
      </div>
      <div className="agent-bubble agent-bubble-agent">
        <p className="text-[12px] font-medium text-slate-500">{title}</p>
        <p className="mt-1 text-[13px] leading-relaxed text-ink">{t.agent.welcomeBody}</p>
        <p className="mt-2 text-[12px] text-slate-400">{t.agent.welcomeHint}</p>
      </div>
    </div>
  );

  if (embedded && !session.prompt.trim()) {
    return (
      <div className={panelClass} aria-label={t.agent.chatAria}>
        <div className="agent-chat-panel-inner">{welcome}</div>
      </div>
    );
  }

  if (!embedded && !open) return null;

  if (!session.prompt.trim()) {
    return (
      <aside className={panelClass} aria-label={t.agent.chatAria}>
        <div className="agent-chat-panel-inner">{welcome}</div>
      </aside>
    );
  }

  return (
    <aside className={panelClass} aria-label={t.agent.chatAria}>
      <div className="agent-chat-panel-inner">
        <div className="agent-msg agent-msg-user agent-chat-panel-msg">
          <div className="agent-avatar agent-avatar-user">{userName.slice(0, 1).toUpperCase()}</div>
          <div className="agent-bubble agent-bubble-user">
            {activeSkill && (
              <span className="agent-skill-pill agent-skill-pill-inline">{activeSkill.title}</span>
            )}
            <p className="agent-chat-prompt-text">{session.prompt}</p>
          </div>
        </div>

        {!session.agentAccepted ? (
          <div className="agent-msg agent-msg-agent agent-chat-panel-msg">
            <div className="agent-avatar">
              <SpartPotato size="sm" />
            </div>
            <div className="agent-bubble agent-bubble-agent">
              <p className="text-[12px] font-medium text-slate-500">{title}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-ink">{t.agent.pendingBody}</p>
              {onAccept && (
                <button type="button" className="agent-chat-panel-start mt-3" onClick={onAccept}>
                  {t.agent.startConfig}
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="agent-msg agent-msg-agent agent-chat-panel-msg">
              <div className="agent-avatar">
                <SpartPotato size="sm" />
              </div>
              <div className="agent-bubble agent-bubble-agent">
                <p className="text-[12px] font-medium text-slate-500">{title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-ink">
                  {introText(flow, session.prompt, t)}
                </p>
              </div>
            </div>

            {flow.directGenerate ? (
              session.generation && <AgentGenerationSlots generation={session.generation} />
            ) : isConfirmStep ? (
              <AgentConfirmCard
                flow={flow}
                answers={session.answers}
                onPrev={onPrev ?? (() => {})}
                onConfirm={onConfirm}
              />
            ) : (
              currentStep && (
                <AgentStepCard
                  step={currentStep}
                  stepIndex={session.step}
                  totalSteps={totalSteps}
                  answer={session.answers[currentStep.id]}
                  onSelect={(optionId) => onSelectAnswer(currentStep.id, optionId)}
                  onCustom={(text) => onCustomAnswer(currentStep.id, text)}
                  onPrev={session.step > 1 ? onPrev : undefined}
                  onNext={onNext}
                  onAutoDecide={onAutoDecide}
                  showPrev={session.step > 1}
                  nextLabel={session.step === totalSteps ? t.agent.confirmStep : t.agent.next}
                />
              )
            )}

            {session.confirmed && !session.generation && !flow.directGenerate && (
              <div className="agent-typing">
                <span />
                <span />
                <span />
              </div>
            )}
          </>
        )}
      </div>
    </aside>
  );
}
