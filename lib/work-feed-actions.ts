/**
 * 灵感作品 — 两条独立创作链路（对照 d.design）
 *
 * ┌─────────────────────────────────────────────────────────────────┐
 * │ 链路 A · 一键同款 (Same Style)                                   │
 * │  入口：卡片「一键同款」、详情侧栏、底部创作条发送                   │
 * │  目标：/ai-tool/image-generator | video-generator                │
 * │  参数：prompt + modelid + seed + ratio + autostart=1             │
 * │  参考：sessionStorage 写入作品图 → 生成器带参考图直出              │
 * │  无 Agent 分步；用户改 prompt / 风格 chip 后仍走此链路             │
 * └─────────────────────────────────────────────────────────────────┘
 *
 * ┌─────────────────────────────────────────────────────────────────┐
 * │ 链路 B · 发送至 Agent                                            │
 * │  入口：卡片「发送至 Agent」、详情「发送至 Agent」、画布编辑         │
 * │  目标：/canvas?work=&from=&prompt=&modelid=                      │
 * │  行为：作品 seed 到无限画布 → Agent 4 步引导 → 跳转生成器         │
 * │  底部创作条发送 ≠ Agent；仅 Agent 按钮 / 画布编辑走此链路          │
 * └─────────────────────────────────────────────────────────────────┘
 */

import type { AppRouterInstance } from "next/dist/shared/lib/app-router-context.shared-runtime";
import type { WorkItem } from "./types";
import { canvasEntryUrl } from "./agent-canvas-flow";
import { storeComposeRefFromShowcaseWork } from "./compose-ref";
import { showcaseImagePath } from "./showcase";

export type WorkFeedSlice = Pick<WorkItem, "id" | "modelId" | "modelName" | "params"> & {
  categoryKey?: string;
};

export function isVideoWork(work: Pick<WorkItem, "modelId"> & { categoryKey?: string }): boolean {
  const id = work.modelId.toLowerCase();
  const cat = (work.categoryKey || "").toLowerCase();
  return (
    id.includes("seedance") ||
    id.includes("kling") ||
    id.includes("happyhorse") ||
    id.includes("video") ||
    cat.includes("video")
  );
}

function aspectFromParams(params: WorkItem["params"]): string {
  const w = params.width;
  const h = params.height;
  if (!w || !h) return "1:1";
  const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
  const d = gcd(w, h);
  return `${w / d}:${h / d}`;
}

export function workAspectRatio(work: Pick<WorkItem, "params">): string {
  return aspectFromParams(work.params);
}

/** 链路 A — 一键同款：生成器 + autostart，不走 Agent */
export function buildSameStyleHref(
  work: Pick<WorkItem, "modelId" | "params"> & { id?: string; categoryKey?: string },
  overrides?: { prompt?: string }
): string {
  const video = isVideoWork(work);
  const prompt = (overrides?.prompt ?? work.params.prompt).trim();
  const params = new URLSearchParams({
    prompt,
    modelid: work.modelId,
    autostart: "1",
  });

  if (work.params.negative) params.set("negative", work.params.negative);
  params.set("seed", String(work.params.seed));
  params.set("ratio", `${aspectFromParams(work.params)} | 1`);

  const base = video ? "/ai-tool/video-generator" : "/ai-tool/image-generator";
  if (video) params.set("tab", "video");
  if (work.id) {
    params.set("ref", "1");
    params.set("work", work.id);
  }

  return `${base}?${params.toString()}`;
}

/** 链路 B — 发送至 Agent：Canvas 分步引导 */
export function buildAgentHref(
  work: WorkFeedSlice,
  from: "feed" | "work" = "feed",
  overrides?: { prompt?: string }
): string {
  const mode = isVideoWork(work) ? "video" : "image";
  const prompt = (overrides?.prompt ?? work.params.prompt).trim();
  return canvasEntryUrl(prompt, mode, {
    model: work.modelId,
    from,
    workId: work.id,
  });
}

/** 画布编辑 — 同 Agent 链路，作品已 seed 到画布 */
export function buildCanvasEditHref(work: WorkFeedSlice): string {
  return buildAgentHref(work, "work");
}

export function workShowcaseRefUrl(workId: string): string {
  return showcaseImagePath(workId);
}

/** 一键同款前写入参考图，供生成器读取 */
export async function primeSameStyleReference(workId: string): Promise<void> {
  await storeComposeRefFromShowcaseWork(workId);
}

export async function navigateSameStyle(
  router: AppRouterInstance,
  work: WorkFeedSlice,
  overrides?: { prompt?: string }
): Promise<void> {
  await primeSameStyleReference(work.id);
  router.push(buildSameStyleHref(work, overrides));
}

/** 首页 browse 模式 — 卡片下方 inline 生成，不跳转生成器 */
export async function submitSameStyleInline(
  submitFromCompose: (opts: {
    prompt: string;
    mode: "image" | "video";
    modelId: string;
    aspect?: string;
    duration?: number;
    hasRef?: boolean;
    hasEndRef?: boolean;
    sourceWorkId?: string;
  }) => string | null,
  work: WorkFeedSlice,
  overrides?: { prompt?: string; modelId?: string }
): Promise<string | null> {
  await primeSameStyleReference(work.id);
  const video = isVideoWork(work);
  const prompt = (overrides?.prompt ?? work.params.prompt).trim();
  return submitFromCompose({
    prompt,
    mode: video ? "video" : "image",
    modelId: overrides?.modelId ?? work.modelId,
    aspect: workAspectRatio(work),
    hasRef: true,
    sourceWorkId: work.id,
  });
}

export async function navigateToAgent(
  router: AppRouterInstance,
  work: WorkFeedSlice,
  from: "feed" | "work" = "feed",
  overrides?: { prompt?: string }
): Promise<void> {
  router.push(buildAgentHref(work, from, overrides));
}
