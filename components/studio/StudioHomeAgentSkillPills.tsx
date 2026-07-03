"use client";

import { FEATURED_HOME_AGENT_SKILLS, getAgentSkill } from "@/lib/agent-skills-catalog";
import { useTranslations } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** 首页 compose 下方 — 常用 Skill 快捷入口（d.design 式） */
export function StudioHomeAgentSkillPills({
  onSelect,
  activeSkillId,
}: {
  onSelect: (skillId: string) => void;
  activeSkillId?: string;
}) {
  const { t } = useTranslations();

  return (
    <div className="studio-home-skill-pills" aria-label={t.agent.skillPillsAria}>
      {FEATURED_HOME_AGENT_SKILLS.map((id) => {
        const skill = getAgentSkill(id);
        if (!skill) return null;
        return (
          <button
            key={id}
            type="button"
            className={cn("studio-home-skill-pill", activeSkillId === id && "studio-home-skill-pill-active")}
            onClick={() => onSelect(id)}
          >
            {skill.title}
          </button>
        );
      })}
    </div>
  );
}
