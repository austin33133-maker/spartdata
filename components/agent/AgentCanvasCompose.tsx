"use client";

import { useState } from "react";
import { ArrowUp, Bot, ChevronDown, ImagePlus, Plus, Receipt, Square } from "lucide-react";import { cn } from "@/lib/utils";
import { useAuth } from "@/lib/auth-context";
import { useAuthModal } from "@/lib/auth-modal-context";
import { useComposeSkillMentions } from "@/lib/use-compose-skill-mentions";
import { useTranslations } from "@/lib/i18n";
import type { AgentSkillEntry } from "@/lib/agent-skills-catalog";

const AGENTS = [
  { id: "visual", labelKey: "imageExpertTitle" as const, mode: "image" as const },
  { id: "video", labelKey: "videoExpertTitle" as const, mode: "video" as const },
];

export function AgentCanvasCompose({
  prompt,
  mode,
  onPromptChange,
  onSubmit,
  onModeChange,
  onSkillApplied,
  busy,
  docked = false,
  onOpenBilling,
}: {
  prompt: string;
  mode: "image" | "video";
  onPromptChange: (v: string) => void;
  onSubmit: () => void;
  onModeChange?: (mode: "image" | "video") => void;
  onSkillApplied?: (skill: AgentSkillEntry) => void;
  busy?: boolean;
  docked?: boolean;
  onOpenBilling?: () => void;
}) {
  const { isLoggedIn } = useAuth();
  const { openAuth } = useAuthModal();
  const { t } = useTranslations();
  const [agentOpen, setAgentOpen] = useState(false);
  const agent = AGENTS.find((a) => a.mode === mode) ?? AGENTS[0];

  const { mentionOpen, filteredSkills, handleChange, selectSkill, closeMentions } =
    useComposeSkillMentions(prompt, onPromptChange, onSkillApplied);

  const handleSubmit = () => {
    const q = prompt.trim();
    if (!q) return;
    if (!isLoggedIn) {
      openAuth("login");
      return;
    }
    onSubmit();
  };

  return (
    <div className={cn("agent-compose-wrap", docked && "agent-compose-wrap-docked")}>
      <div className="agent-compose-card">
        <textarea
          value={prompt}
          onChange={(e) => handleChange(e.target.value)}
          placeholder={t.agent.composePlaceholder}
          rows={2}
          className="agent-compose-input"
          onKeyDown={(e) => {
            if (mentionOpen && e.key === "Escape") {
              e.preventDefault();
              closeMentions();
              return;
            }
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              handleSubmit();
            }
          }}
        />
        {mentionOpen && filteredSkills.length > 0 && (
          <div className="agent-compose-mentions" role="listbox">
            {filteredSkills.map((skill) => (
              <button
                key={skill.id}
                type="button"
                role="option"
                className="agent-compose-mention-item"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => selectSkill(skill)}
              >
                <span className="font-medium text-ink">@{skill.title}</span>
                <span className="text-[11px] text-slate-400">{skill.category}</span>
              </button>
            ))}
          </div>
        )}
        <div className="agent-compose-toolbar">
          <div className="relative">
            <button
              type="button"
              className="agent-compose-chip"
              onClick={() => setAgentOpen((v) => !v)}
            >
              <Bot className="h-3.5 w-3.5" />
              {t.agent[agent.labelKey]}
              <ChevronDown className="h-3 w-3 opacity-50" />
            </button>
            {agentOpen && (
              <div className="absolute bottom-full left-0 z-10 mb-1 w-40 rounded-[10px] border border-[#ebebeb] bg-white py-1 shadow-lg">
                {AGENTS.map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    className="block w-full px-3 py-2 text-left text-[12px] hover:bg-[#f5f6f8]"
                    onClick={() => {
                      setAgentOpen(false);
                      onModeChange?.(a.mode);
                    }}
                  >
                    {t.agent[a.labelKey]}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button type="button" className="agent-compose-chip agent-compose-chip-icon" title="添加附件" hidden>
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button type="button" className="agent-compose-chip agent-compose-chip-icon" title="参考图" hidden>
            <ImagePlus className="h-3.5 w-3.5" />
          </button>
          {onOpenBilling && (
            <button
              type="button"
              className="agent-compose-chip agent-compose-chip-icon"
              title="消费记录"
              onClick={onOpenBilling}
            >
              <Receipt className="h-3.5 w-3.5" />
            </button>
          )}
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!prompt.trim() || busy}
              className={cn("agent-compose-send", prompt.trim() && "agent-compose-send-ready")}
            >
              {busy ? <Square className="h-3.5 w-3.5" /> : <ArrowUp className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
