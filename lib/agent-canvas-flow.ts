import type { CanvasEntrySource } from "./canvas-entry";
import {
  enrichPromptWithSkill,
  prefilledSkillAnswers,
  resolveAgentFlow,
  buildSkillVariantPrompts,
  type SkillVariantSpec,
} from "./agent-skill-runtime";

export interface FlowOption {
  id: string;
  label: string;
  description?: string;
  recommended?: boolean;
  /** Extra query param value for generator */
  meta?: Record<string, string>;
}

export interface FlowStep {
  id: string;
  title: string;
  question: string;
  options: FlowOption[];
}

export interface AgentFlow {
  id: string;
  agentName: string;
  agentTitle: string;
  sessionTitle: string;
  intro: (prompt: string) => string;
  steps: FlowStep[];
  generatorPath: string;
  /** Skip step cards — plan message then inline generation (logo flow) */
  directGenerate?: boolean;
  variantCount?: number;
}

/** Skills that use the logo direct-generate flow */
export const LOGO_SKILL_IDS = new Set(["logo-minimal", "brand-ip", "brand-kit"]);

const IMAGE_STEPS: FlowStep[] = [
  {
    id: "usage",
    title: "需求确认",
    question: "这张图打算用在哪里？",
    options: [
      {
        id: "ecom",
        label: "电商主图",
        description: "白底/场景主图，适合淘宝、亚马逊上架",
        recommended: true,
        meta: { usage: "ecom" },
      },
      {
        id: "social",
        label: "社交媒体",
        description: "小红书、Instagram 种草与封面",
        meta: { usage: "social" },
      },
      {
        id: "poster",
        label: "广告海报",
        description: "促销、品牌宣传、活动 KV",
        meta: { usage: "poster" },
      },
      {
        id: "brand",
        label: "品牌视觉",
        description: "官网、PPT、包装延展",
        meta: { usage: "brand" },
      },
    ],
  },
  {
    id: "style",
    title: "需求确认",
    question: "你更倾向哪种视觉感觉？",
    options: [
      {
        id: "photo",
        label: "写实摄影",
        description: "棚拍质感，柔光，商品细节清晰",
        recommended: true,
        meta: { style: "photorealistic studio lighting" },
      },
      {
        id: "3d",
        label: "3D 渲染",
        description: "C4D 风格，圆润材质，高饱和",
        meta: { style: "3D render, soft lighting" },
      },
      {
        id: "illust",
        label: "插画手绘",
        description: "扁平或水彩，适合生活方式内容",
        meta: { style: "illustration, hand-drawn" },
      },
      {
        id: "guochao",
        label: "国潮国风",
        description: "传统元素 + 现代排版，冲击感强",
        meta: { style: "Chinese aesthetic, bold colors" },
      },
    ],
  },
  {
    id: "ratio",
    title: "需求确认",
    question: "画幅比例怎么定？",
    options: [
      {
        id: "1:1",
        label: "1:1 方形",
        description: "电商主图、头像、社媒方图",
        recommended: true,
        meta: { ratio: "1:1" },
      },
      {
        id: "3:4",
        label: "3:4 竖版",
        description: "小红书、手机海报",
        meta: { ratio: "3:4" },
      },
      {
        id: "16:9",
        label: "16:9 横版",
        description: "Banner、视频封面",
        meta: { ratio: "16:9" },
      },
      {
        id: "9:16",
        label: "9:16 竖屏",
        description: "短视频封面、Story",
        meta: { ratio: "9:16" },
      },
    ],
  },
  {
    id: "model",
    title: "需求确认",
    question: "用哪个模型生成？",
    options: [
      {
        id: "seedream",
        label: "Seedream 4.5",
        description: "综合质量最佳，推荐",
        recommended: true,
        meta: { model: "seedream-45" },
      },
      {
        id: "qwen-image",
        label: "Spart Image",
        description: "速度快，适合批量试稿",
        meta: { model: "qwen-image" },
      },
      {
        id: "recommend",
        label: "你来推荐",
        description: "根据风格自动选择",
        meta: { model: "seedream-45" },
      },
    ],
  },
];

const VIDEO_STEPS: FlowStep[] = [
  {
    id: "usage",
    title: "需求确认",
    question: "这条视频打算用在哪里？",
    options: [
      {
        id: "short",
        label: "短视频平台",
        description: "抖音 / 快手 / Reels，15–60 秒",
        recommended: true,
        meta: { usage: "short" },
      },
      {
        id: "product",
        label: "商品展示",
        description: "旋转、特写、功能演示",
        meta: { usage: "product" },
      },
      {
        id: "ad",
        label: "广告片头",
        description: "5–10 秒，强节奏",
        meta: { usage: "ad" },
      },
    ],
  },
  {
    id: "motion",
    title: "需求确认",
    question: "镜头运动偏好？",
    options: [
      {
        id: "slow",
        label: "慢推慢拉",
        description: "稳定、高级、适合产品",
        recommended: true,
        meta: { motion: "slow push in" },
      },
      {
        id: "dynamic",
        label: "动感穿梭",
        description: "快切、运动模糊、节奏感",
        meta: { motion: "dynamic camera" },
      },
      {
        id: "static",
        label: "固定机位",
        description: "主体动、镜头不动",
        meta: { motion: "static camera" },
      },
    ],
  },
  {
    id: "ratio",
    title: "需求确认",
    question: "画幅比例？",
    options: [
      {
        id: "9:16",
        label: "9:16 竖屏",
        description: "短视频默认",
        recommended: true,
        meta: { ratio: "9:16" },
      },
      {
        id: "16:9",
        label: "16:9 横版",
        description: "YouTube / 官网",
        meta: { ratio: "16:9" },
      },
      {
        id: "1:1",
        label: "1:1 方形",
        description: "社媒通用",
        meta: { ratio: "1:1" },
      },
    ],
  },
  {
    id: "model",
    title: "需求确认",
    question: "视频模型？",
    options: [
      {
        id: "happyhorse-1.1",
        label: "HappyHorse 1.1",
        description: "旗舰视频，运动更稳",
        recommended: true,
        meta: { model: "happyhorse-1.1" },
      },
      {
        id: "seedance",
        label: "Seedance 2.0",
        description: "综合质量最佳",
        meta: { model: "seedance-2" },
      },
      {
        id: "happyhorse-1.0",
        label: "HappyHorse 1.0",
        description: "高性价比试稿",
        meta: { model: "happyhorse-1.0" },
      },
    ],
  },
];

export const LOGO_AGENT_FLOW: AgentFlow = {
  id: "logo",
  agentName: "Logo 设计专家",
  agentTitle: "品牌 Logo 设计专家已接手",
  sessionTitle: "Logo 设计",
  intro: (prompt) =>
    `品牌名已知，直接为你生成三个方向的 Logo。${prompt.slice(0, 60)}${prompt.length > 60 ? "…" : ""}`,
  steps: [],
  generatorPath: "/ai-tool/image-generator",
  directGenerate: true,
  variantCount: 3,
};

export const IMAGE_AGENT_FLOW: AgentFlow = {
  id: "image",
  agentName: "Spart 视觉导演",
  agentTitle: "金牌视觉导演已接手",
  sessionTitle: "视觉创作讨论",
  intro: (prompt) =>
    `好的，来做一张符合需求的图！你的描述是「${prompt.slice(0, 80)}${prompt.length > 80 ? "…" : ""}」，先帮我确认几个方向：`,
  steps: IMAGE_STEPS,
  generatorPath: "/ai-tool/image-generator",
};

export const VIDEO_AGENT_FLOW: AgentFlow = {
  id: "video",
  agentName: "Spart 影像导演",
  agentTitle: "金牌影像导演已接手",
  sessionTitle: "视频创作讨论",
  intro: (prompt) =>
    `收到，我们来拍一条符合需求的视频！主题是「${prompt.slice(0, 80)}${prompt.length > 80 ? "…" : ""}」，先确认几个方向：`,
  steps: VIDEO_STEPS,
  generatorPath: "/ai-tool/video-generator",
};

export function getAgentFlow(mode: "image" | "video", skillId?: string, prompt?: string): AgentFlow {
  return resolveAgentFlow(mode, skillId, prompt);
}

/** @deprecated use prefilledSkillAnswers */
export function prefilledModelAnswer(
  flow: AgentFlow,
  modelId: string | null,
  skillId?: string
): Record<string, { optionId: string }> {
  return prefilledSkillAnswers(flow, skillId, modelId);
}

export function isLogoAgentFlow(flow: AgentFlow): boolean {
  return flow.id === "logo" || Boolean(flow.directGenerate);
}

export type { SkillVariantSpec } from "./agent-skill-runtime";

/** @deprecated use SkillVariantSpec */
export type LogoVariantSpec = SkillVariantSpec;

export function buildLogoVariantPrompts(base: string, skillId?: string): SkillVariantSpec[] {
  return buildSkillVariantPrompts(skillId, base);
}

export function optionLabel(step: FlowStep, optionId: string, custom?: string): string {
  if (optionId === "custom" && custom) return custom;
  return step.options.find((o) => o.id === optionId)?.label ?? optionId;
}

export function buildGeneratorUrl(
  flow: AgentFlow,
  prompt: string,
  answers: Record<string, { optionId: string; custom?: string }>,
  skillId?: string
): string {
  const params = new URLSearchParams();
  const resolvedSkillId = skillId ?? (flow.id !== "image" && flow.id !== "video" ? flow.id : undefined);
  params.set("prompt", enrichPromptWithSkill(prompt, resolvedSkillId, flow, answers));
  params.set("autostart", "1");

  for (const step of flow.steps) {
    const ans = answers[step.id];
    if (!ans) continue;
    const opt = step.options.find((o) => o.id === ans.optionId);
    if (opt?.meta?.ratio) params.set("ratio", `${opt.meta.ratio} | 1`);
    if (opt?.meta?.model) params.set("modelid", opt.meta.model);
  }

  return `${flow.generatorPath}?${params.toString()}`;
}

/** d.design 式：从创作框/技能/作品进入且已有任务描述时，跳过「开始配置」二次确认 */
export function shouldAutoAcceptAgent(
  entryFrom: CanvasEntrySource | undefined,
  prompt: string,
  hasVisual: boolean
): boolean {
  if (!prompt.trim()) return false;
  if (hasVisual) return true;
  return (
    entryFrom === "home" ||
    entryFrom === "compose" ||
    entryFrom === "skill" ||
    entryFrom === "work" ||
    entryFrom === "feed"
  );
}

export function canvasEntryUrl(
  prompt: string,
  mode: "image" | "video" = "image",
  extras?: {
    model?: string;
    chatModel?: string;
    ref?: boolean;
    skill?: string;
    from?: CanvasEntrySource;
    workId?: string;
  }
): string {
  const params = new URLSearchParams();
  if (prompt.trim()) params.set("prompt", prompt.trim());
  params.set("mode", mode);
  params.set("step", "1");
  if (extras?.model) params.set("modelid", extras.model);
  if (extras?.chatModel) params.set("chatModel", extras.chatModel);
  if (extras?.ref) params.set("ref", "1");
  if (extras?.skill) params.set("skill", extras.skill);
  if (extras?.from) params.set("from", extras.from);
  if (extras?.workId) params.set("work", extras.workId);
  return `/canvas?${params.toString()}`;
}
