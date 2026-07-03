/** 消费记录分类 — 对照 d.design「堆豆记录」 */

export type ConsumptionCategory =
  | "agent"
  | "image"
  | "video"
  | "chat"
  | "topup"
  | "bonus"
  | "system"
  | "other";

const VIDEO_MODEL = /video|seedance|kling|happyhorse|wan.*video|runway|luma/i;
const IMAGE_MODEL =
  /flux|seedream|dall|midjourney|imagen|gpt-image|qwen-image|kolors|recraft|sd-|stable/i;
const CHAT_MODEL = /gpt|claude|gemini|deepseek|qwen(?!-image)|llama|mistral|grok/i;

export function classifyConsumptionLog(input: {
  type: number;
  modelName?: string | null;
}): { category: ConsumptionCategory; event: string } {
  const type = Number(input.type);
  const model = String(input.modelName || "").trim();
  const lower = model.toLowerCase();

  if (type === 3) return { category: "topup", event: "充值到账" };
  if (type === 5) return { category: "bonus", event: "签到 / 赠送" };
  if (type === 4) return { category: "system", event: "系统调整" };

  if (type === 1) {
    if (VIDEO_MODEL.test(lower)) {
      return { category: "video", event: model ? `视频生成 · ${model}` : "视频生成" };
    }
    return { category: "image", event: model ? `图片生成 · ${model}` : "图片生成消耗" };
  }

  if (type === 2) {
    if (CHAT_MODEL.test(lower)) {
      return { category: "agent", event: model ? `Agent 任务 · ${model}` : "Agent 任务" };
    }
    return { category: "chat", event: model ? `文字对话 · ${model}` : "文字对话" };
  }

  return { category: "other", event: model ? `API 调用 · ${model}` : "API 调用" };
}

export const CONSUMPTION_CATEGORY_LABEL: Record<ConsumptionCategory, string> = {
  agent: "Agent",
  image: "图片",
  video: "视频",
  chat: "文字",
  topup: "充值",
  bonus: "赠送",
  system: "系统",
  other: "其他",
};
