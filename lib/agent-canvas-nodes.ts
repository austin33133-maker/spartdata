/** Spart Agent 画布节点 — 自研数据结构（不依赖第三方画布 SDK） */

import { getFeaturedShowcase, getShowcaseEntryById, showcaseImagePath } from "./showcase";
import { artboardSizeFromAspect, fitViewportToNode } from "./canvas-aesthetics";

export interface CanvasNode {
  id: string;
  type: "image" | "text";
  x: number;
  y: number;
  width: number;
  height: number;
  src?: string;
  label?: string;
  workId?: string;
}

export interface CanvasViewport {
  panX: number;
  panY: number;
  zoom: number;
}

export const DEFAULT_CANVAS_VIEWPORT: CanvasViewport = {
  panX: 0,
  panY: 0,
  zoom: 0.72,
};

export { fitViewportToNode };

export function newNodeId(): string {
  return `n${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export function createImageNode(opts: {
  workId?: string;
  src: string;
  width: number;
  height: number;
  x?: number;
  y?: number;
  label?: string;
}): CanvasNode {
  const w = opts.width;
  const h = opts.height;
  return {
    id: newNodeId(),
    type: "image",
    x: opts.x ?? -w / 2,
    y: opts.y ?? -h / 2,
    width: w,
    height: h,
    src: opts.src,
    workId: opts.workId,
    label: opts.label,
  };
}

export function createTextNode(text: string): CanvasNode {
  return {
    id: newNodeId(),
    type: "text",
    x: -200,
    y: -32,
    width: 400,
    height: 64,
    label: text.slice(0, 80),
  };
}

/** 从灵感作品 / 参考图参数生成初始画布节点 */
export function seedCanvasNodes(
  workId: string | null,
  refOnly: boolean,
  opts: { canvasPreview?: boolean } = {}
): {
  nodes: CanvasNode[];
  viewport: CanvasViewport;
} {
  const showOnCanvas = opts.canvasPreview !== false;

  if (workId && showOnCanvas) {
    const entry = getShowcaseEntryById(workId);
    const pw = entry?.params.width ?? 768;
    const ph = entry?.params.height ?? 1152;
    const { width: displayW, height: displayH } = artboardSizeFromAspect(pw, ph);
    const src = showcaseImagePath(workId);
    const nodes = [
      createImageNode({
        workId,
        src,
        width: displayW,
        height: displayH,
        label: entry?.title,
      }),
    ];
    const viewport =
      typeof window !== "undefined"
        ? fitViewportToNode(displayW, displayH, window.innerWidth, window.innerHeight)
        : { ...DEFAULT_CANVAS_VIEWPORT };
    return { nodes, viewport };
  }

  if (workId && !showOnCanvas) {
    return { nodes: [], viewport: { ...DEFAULT_CANVAS_VIEWPORT } };
  }

  if (refOnly) {
    const featured = getFeaturedShowcase();
    return seedCanvasNodes(featured.id, false);
  }

  return { nodes: [], viewport: { ...DEFAULT_CANVAS_VIEWPORT } };
}

export function clampZoom(z: number): number {
  return Math.min(2, Math.max(0.15, Math.round(z * 100) / 100));
}
