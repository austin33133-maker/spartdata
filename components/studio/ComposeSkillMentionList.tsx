"use client";

import type { AgentSkillEntry } from "@/lib/agent-skills-catalog";
import { cn } from "@/lib/utils";

/** @ skill 下拉 — 复用于首页 / Dock / Canvas */
export function ComposeSkillMentionList({
  open,
  skills,
  onSelect,
  className,
}: {
  open: boolean;
  skills: AgentSkillEntry[];
  onSelect: (skill: AgentSkillEntry) => void;
  className?: string;
}) {
  if (!open || skills.length === 0) return null;

  return (
    <div className={cn("studio-compose-mentions", className)} role="listbox">
      {skills.map((skill) => (
        <button
          key={skill.id}
          type="button"
          role="option"
          className="studio-compose-mention-item"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onSelect(skill)}
        >
          <span className="font-medium text-ink">@{skill.title}</span>
          <span className="text-[11px] text-slate-400">{skill.category}</span>
        </button>
      ))}
    </div>
  );
}
