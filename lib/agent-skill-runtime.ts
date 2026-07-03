import type { AgentFlow, FlowStep } from "./agent-canvas-flow";
import { IMAGE_AGENT_FLOW, LOGO_SKILL_IDS, VIDEO_AGENT_FLOW } from "./agent-canvas-flow";
import { FLOW_STEP_TEMPLATES, type FlowStepTemplateId } from "./agent-flow-templates";
import { getAgentSkill, type AgentSkillEntry } from "./agent-skills-catalog";

export interface SkillVariantSpec {
  id: string;
  label?: string;
  labelKey?: "variantWordmark" | "variantEmblem" | "variantIcon";
  prompt: string;
  ratio?: string;
}

export interface SkillVariantDef {
  id: string;
  /** 中文展示标签（生成槽位标题） */
  label: string;
  labelKey?: "variantWordmark" | "variantEmblem" | "variantIcon";
  /** 追加在 user prompt 后的英文/中英混合生成指令 */
  suffix: string;
  /** 可选固定画幅，如 1:1 */
  ratio?: string;
}

export interface SkillRuntime {
  mode: "image" | "video";
  agentName: string;
  agentTitle: string;
  sessionTitle: string;
  /** 支持 {{prompt}} 占位符 */
  intro: string;
  directGenerate?: boolean;
  stepTemplate?: FlowStepTemplateId;
  steps?: FlowStep[];
  variants?: SkillVariantDef[];
  /** 预填 step optionId，如 { platform: "taobao" } */
  defaultAnswers?: Record<string, string>;
  defaultModel?: string;
  defaultRatio?: string;
  promptEnrich?: string[];
  methodology?: string[];
  deliverables?: string[];
  constraints?: string[];
  examples?: string[];
}

function clip(text: string, max: number): string {
  const t = text.trim();
  return t.length > max ? `${t.slice(0, max)}…` : t;
}

function buildIntro(template: string, prompt: string): string {
  return template.replace(/\{\{prompt\}\}/g, clip(prompt, 80));
}

export function getSkillRuntime(skillId: string): SkillRuntime | undefined {
  return getAgentSkill(skillId)?.runtime;
}

function resolveSteps(rt: SkillRuntime): FlowStep[] {
  if (rt.directGenerate) return [];
  if (rt.steps?.length) return rt.steps;
  if (rt.stepTemplate) return [...FLOW_STEP_TEMPLATES[rt.stepTemplate]];
  return rt.mode === "video" ? VIDEO_AGENT_FLOW.steps : IMAGE_AGENT_FLOW.steps;
}

function buildFlowFromRuntime(skillId: string, rt: SkillRuntime, prompt = ""): AgentFlow {
  const steps = resolveSteps(rt);
  return {
    id: skillId,
    agentName: rt.agentName,
    agentTitle: rt.agentTitle,
    sessionTitle: rt.sessionTitle,
    intro: (p) => buildIntro(rt.intro, p || prompt),
    steps,
    generatorPath: rt.mode === "video" ? "/ai-tool/video-generator" : "/ai-tool/image-generator",
    directGenerate: Boolean(rt.directGenerate),
    variantCount: rt.variants?.length ?? (rt.directGenerate ? 3 : undefined),
  };
}

export function resolveAgentFlow(
  mode: "image" | "video",
  skillId?: string,
  prompt?: string
): AgentFlow {
  const resolvedId = resolveSkillId(skillId, prompt);
  if (resolvedId) {
    const rt = getSkillRuntime(resolvedId);
    if (rt) return buildFlowFromRuntime(resolvedId, rt, prompt ?? "");
  }
  if (resolvedId && LOGO_SKILL_IDS.has(resolvedId)) {
    const legacy = getSkillRuntime("logo-minimal");
    if (legacy) return buildFlowFromRuntime(resolvedId, legacy, prompt ?? "");
  }
  const effectiveMode = resolvedId ? (getSkillRuntime(resolvedId)?.mode ?? mode) : mode;
  return effectiveMode === "video" ? VIDEO_AGENT_FLOW : IMAGE_AGENT_FLOW;
}

function resolveSkillId(skillId?: string, prompt?: string): string | undefined {
  if (skillId) return skillId;
  const text = prompt?.trim() ?? "";
  if (/logo|ロゴ|标志|标识/i.test(text)) return "logo-minimal";
  return skillId;
}

/** 从 skill runtime 预填 answers（含 model step） */
export function prefilledSkillAnswers(
  flow: AgentFlow,
  skillId: string | undefined,
  modelId: string | null
): Record<string, { optionId: string }> {
  const answers: Record<string, { optionId: string }> = {};
  const rt = skillId ? getSkillRuntime(skillId) : undefined;

  if (rt?.defaultAnswers) {
    for (const [stepId, optionId] of Object.entries(rt.defaultAnswers)) {
      answers[stepId] = { optionId };
    }
  }

  const modelStep = flow.steps.find((s) => s.id === "model");
  if (modelStep) {
    const targetModel = modelId ?? rt?.defaultModel;
    if (targetModel) {
      const opt =
        modelStep.options.find((o) => o.meta?.model === targetModel) ??
        modelStep.options.find((o) => o.recommended) ??
        modelStep.options[0];
      answers.model = { optionId: opt.id };
    }
  }

  return answers;
}

export function enrichPromptWithSkill(
  base: string,
  skillId: string | undefined,
  flow: AgentFlow,
  answers: Record<string, { optionId: string; custom?: string }>
): string {
  const rt = skillId ? getSkillRuntime(skillId) : undefined;
  const parts = [base.trim()];

  if (rt?.promptEnrich?.length) parts.push(rt.promptEnrich.join("，"));

  for (const step of flow.steps) {
    if (step.id === "model") continue;
    const ans = answers[step.id];
    if (!ans) continue;
    const opt = step.options.find((o) => o.id === ans.optionId);
    for (const key of ["style", "tone", "motion", "atmosphere", "selling", "trust", "hero", "campaign", "visual", "note"] as const) {
      const val = opt?.meta?.[key];
      if (val) parts.push(val);
    }
  }

  return parts.filter(Boolean).join("，");
}

export function buildSkillVariantPrompts(skillId: string | undefined, base: string): SkillVariantSpec[] {
  const rt = skillId ? getSkillRuntime(skillId) : undefined;
  const trimmed = base.trim();
  const prefixParts = [trimmed];
  if (rt?.promptEnrich?.length) prefixParts.push(rt.promptEnrich.join("，"));
  const prefix = prefixParts.filter(Boolean).join("，");

  if (rt?.variants?.length) {
    return rt.variants.map((v) => ({
      id: v.id,
      label: v.label,
      labelKey: v.labelKey,
      prompt: `${prefix}${v.suffix}`,
      ratio: v.ratio ?? rt.defaultRatio,
    }));
  }

  return [
    {
      id: "wordmark",
      label: "方向 A · 字母标",
      labelKey: "variantWordmark",
      prompt: `${prefix}，minimalist wordmark logo, flat vector, clean typography, white background`,
    },
    {
      id: "emblem",
      label: "方向 B · 徽章标",
      labelKey: "variantEmblem",
      prompt: `${prefix}，circular emblem badge logo, stamp style, balanced composition, white background`,
    },
    {
      id: "icon",
      label: "方向 C · 图形标",
      labelKey: "variantIcon",
      prompt: `${prefix}，abstract icon mark, geometric symbol, modern app icon style, white background`,
    },
  ];
}

export function mergeSkillPromptWithRuntime(base: string, skill: AgentSkillEntry): string {
  const trimmed = base.trim();
  const mention = `@${skill.title}`;
  if (trimmed.includes(mention) || trimmed.includes(skill.prompt.slice(0, 12))) return trimmed;
  const enrich = skill.runtime?.promptEnrich?.join("，");
  const seed = enrich ? `${skill.prompt}，${enrich}` : skill.prompt;
  if (!trimmed) return `${mention} ${seed}`;
  return `${mention} ${trimmed}`;
}

export type { AgentSkillEntry };
