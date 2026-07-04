"use client";

import { SpartPotato } from "@/components/brand/SpartPotato";
import { AGENT_SKILLS, type AgentSkillEntry } from "@/lib/agent-skills-catalog";
import { useTranslations } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Spart Agent 技能栏 — 紧凑模式用于画布侧栏 */
export function AgentSkillSidebar({
  activeSkillId,
  onSelectSkill,
  className,
  embedded = false,
  compact = false,
}: {
  activeSkillId?: string;
  onSelectSkill: (skill: AgentSkillEntry) => void;
  className?: string;
  embedded?: boolean;
  compact?: boolean;
}) {
  const { t } = useTranslations();

  if (compact) {
    return (
      <div className={cn("agent-skill-compact", className)} aria-label="Agent Skills">
        <p className="agent-skill-compact-label">Skill</p>
        <div className="agent-skill-compact-list">
          {AGENT_SKILLS.map((skill) => (
            <button
              key={skill.id}
              type="button"
              onClick={() => onSelectSkill(skill)}
              className={cn(
                "agent-skill-compact-chip",
                skill.id === activeSkillId && "agent-skill-compact-chip-active"
              )}
            >
              {skill.title}
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <aside
      className={cn("agent-skill-sidebar", embedded && "agent-skill-sidebar-embedded", className)}
      aria-label="Agent Skills"
    >
      <div className="agent-skill-sidebar-head">
        <SpartPotato size="lg" alive />
        <p className="agent-skill-sidebar-tagline">{t.agentCanvas.skillsTagline}</p>
      </div>
      <nav className="agent-skill-sidebar-list">
        {AGENT_SKILLS.map((skill, index) => {
          const active = skill.id === activeSkillId;
          return (
            <button
              key={skill.id}
              type="button"
              onClick={() => onSelectSkill(skill)}
              className={cn(
                "agent-skill-sidebar-item",
                active && "agent-skill-sidebar-item-active",
                index === 0 && "agent-skill-sidebar-item-featured"
              )}
            >
              <span className="agent-skill-sidebar-item-title">{skill.title}</span>
              <span className="agent-skill-sidebar-item-desc">{skill.description}</span>
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
