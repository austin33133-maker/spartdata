/**
 * Spart Agent Skills — runtime catalog (MIT)
 * Maintainer: austin33133@gmail.com — 100% original prompts
 * Source: skills/spart-agent/catalog.json
 */

import catalog from "../skills/spart-agent/catalog.json";
import type { SkillRuntime } from "./agent-skill-runtime";

export interface AgentSkillEntry {
  id: string;
  title: string;
  description: string;
  category: string;
  categoryId: AgentSkillCategoryId;
  prompt: string;
  seed: string;
  runtime?: SkillRuntime;
}

export type AgentSkillCategoryId = "brand" | "ecom" | "poster" | "music";

export const AGENT_SKILL_CATEGORIES = catalog.categories as {
  id: AgentSkillCategoryId;
  label: string;
  description: string;
}[];

export const AGENT_SKILLS = catalog.skills as AgentSkillEntry[];

export const AGENT_SKILL_COUNT = AGENT_SKILLS.length;

export function getAgentSkill(id: string): AgentSkillEntry | undefined {
  return AGENT_SKILLS.find((s) => s.id === id);
}

export function getAgentSkillsByCategory(categoryId: AgentSkillCategoryId): AgentSkillEntry[] {
  return AGENT_SKILLS.filter((s) => s.categoryId === categoryId);
}

export const FEATURED_HOME_AGENT_SKILLS = catalog.featuredHome as readonly string[];

export const CANVAS_SIDEBAR_SKILL_IDS = catalog.canvasSidebar as readonly string[];
