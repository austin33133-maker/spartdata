"use client";

import { useCallback, useMemo, useState } from "react";
import { AGENT_SKILLS, getAgentSkill, type AgentSkillEntry } from "./agent-skills-catalog";

function mentionToken(skill: AgentSkillEntry): string {
  return `@${skill.title}`;
}

/** 检测 @ 触发 Skill 选择 — 堆友 compose「输入 @ 使用 skill」 */
export function useComposeSkillMentions(
  value: string,
  onChange: (next: string) => void,
  onSkillApplied?: (skill: AgentSkillEntry) => void
) {
  const [mentionOpen, setMentionOpen] = useState(false);
  const [mentionQuery, setMentionQuery] = useState("");

  const detectMention = useCallback((text: string) => {
    const at = text.lastIndexOf("@");
    if (at < 0) {
      setMentionOpen(false);
      setMentionQuery("");
      return;
    }
    const tail = text.slice(at + 1);
    if (tail.includes(" ") || tail.includes("\n")) {
      setMentionOpen(false);
      setMentionQuery("");
      return;
    }
    setMentionOpen(true);
    setMentionQuery(tail);
  }, []);

  const handleChange = useCallback(
    (next: string) => {
      onChange(next);
      detectMention(next);
    },
    [detectMention, onChange]
  );

  const filteredSkills = useMemo(() => {
    const q = mentionQuery.trim().toLowerCase();
    if (!q) return AGENT_SKILLS;
    return AGENT_SKILLS.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    );
  }, [mentionQuery]);

  const selectSkill = useCallback(
    (skill: AgentSkillEntry) => {
      const at = value.lastIndexOf("@");
      const prefix = at >= 0 ? value.slice(0, at) : value;
      const next = `${prefix}${mentionToken(skill)} `;
      onChange(next);
      onSkillApplied?.(skill);
      setMentionOpen(false);
      setMentionQuery("");
    },
    [onChange, onSkillApplied, value]
  );

  const parseSkillFromPrompt = useCallback((text: string): AgentSkillEntry | undefined => {
    for (const skill of AGENT_SKILLS) {
      if (text.includes(mentionToken(skill))) return skill;
    }
    const atMatch = text.match(/@([\u4e00-\u9fa5\w\s-]+)/);
    if (atMatch) {
      const label = atMatch[1].trim();
      return AGENT_SKILLS.find((s) => s.title.startsWith(label) || s.title === label);
    }
    return undefined;
  }, []);

  return {
    mentionOpen,
    mentionQuery,
    filteredSkills,
    handleChange,
    selectSkill,
    parseSkillFromPrompt,
    closeMentions: () => setMentionOpen(false),
  };
}

export function skillMentionInText(skillId: string): string {
  const skill = getAgentSkill(skillId);
  return skill ? mentionToken(skill) : "";
}
