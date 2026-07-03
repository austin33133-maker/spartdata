import { canvasEntryUrl } from "./agent-canvas-flow";
import { getShowcaseEntryById, showcaseImagePath, showcaseVideoPath } from "./showcase";
import {
  buildAgentHref,
  buildSameStyleHref,
  type WorkFeedSlice,
} from "./work-feed-actions";

export {
  buildAgentHref,
  buildSameStyleHref,
  buildCanvasEditHref,
  isVideoWork,
  navigateSameStyle,
  navigateToAgent,
  primeSameStyleReference,
  submitSameStyleInline,
  workAspectRatio,
  workShowcaseRefUrl,
} from "./work-feed-actions";

/** 资产卡片 — 用标题作为初始 prompt，走 Agent 链路 */
export function buildAssetAgentHref(
  title: string,
  assetId?: string,
  assetType?: "image" | "video"
): string {
  const prompt = title.trim() || "基于这张灵感图继续创作";
  const mode = assetType === "video" ? "video" : "image";
  return canvasEntryUrl(prompt, mode, { ref: true, from: "feed", workId: assetId });
}

export function resolveFeedDownloadUrl(id: string, kind: "work" | "asset", assetUrl?: string): string {
  if (kind === "asset" && assetUrl) return assetUrl;
  const entry = getShowcaseEntryById(id);
  return showcaseImagePath(id) || entry?.fallbackImageUrl || showcaseVideoPath(id);
}

export type { WorkFeedSlice };
