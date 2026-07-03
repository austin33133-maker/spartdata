/** Spart 画布审美标准 — 自研尺度体系（行业通用比例，非拷贝第三方） */

import type { CanvasViewport } from "./agent-canvas-nodes";
import { clampZoom } from "./agent-canvas-nodes";

/** 主作品画板目标宽度（Agent 参考图用紧凑尺寸） */
export const CANVAS_ARTBOARD_WIDTH = 520;

/** 侧栏 / 输入区预留，保证画板「撑满」视觉中心 */
export const CANVAS_CHROME = {
  sidebar: 300,
  compose: 160,
  header: 64,
  gutter: 48,
} as const;

/** 画板占可视区域的目标比例 */
export const CANVAS_FILL = {
  width: 0.86,
  height: 0.72,
} as const;

export function artboardSizeFromAspect(aspectWidth: number, aspectHeight: number): {
  width: number;
  height: number;
} {
  const width = CANVAS_ARTBOARD_WIDTH;
  const height = Math.max(320, Math.round((aspectHeight / aspectWidth) * width));
  return { width, height };
}

/** 根据视口尺寸计算 zoom，使节点接近满屏居中 */
export function fitViewportToNode(
  nodeW: number,
  nodeH: number,
  viewW: number,
  viewH: number,
  sidebarWidth = CANVAS_CHROME.sidebar
): CanvasViewport {
  const availW = Math.max(480, viewW - sidebarWidth - CANVAS_CHROME.gutter);
  const availH = Math.max(400, viewH - CANVAS_CHROME.compose - CANVAS_CHROME.header);

  const zoomW = (availW * CANVAS_FILL.width) / nodeW;
  const zoomH = (availH * CANVAS_FILL.height) / nodeH;
  const zoom = clampZoom(Math.min(zoomW, zoomH));

  return {
    panX: 0,
    panY: Math.round(-availH * 0.04),
    zoom,
  };
}

export function defaultUploadNodeSize(aspect = 1): { width: number; height: number } {
  return artboardSizeFromAspect(aspect, 1);
}
