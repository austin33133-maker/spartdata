import { MODEL_COST_PT } from "./pricing-global";

export interface PickerModel {
  id: string;
  name: string;
  desc: string;
  badges: string[];
  kind: "image" | "video";
  cost: number;
  color: string;
}

/** 默认图片模型 — New API 渠道未加载前的兜底 */
export const DEFAULT_IMAGE_MODEL = "qwen-image";

/** 图片旗舰 — 仅展示 New API 渠道已选且能匹配到的模型 */
export const IMAGE_PICKER_MODELS: PickerModel[] = [
  { id: "seedream-45", name: "Seedream 4.5", desc: "ByteDance · ultra HD", badges: ["4K", "Top"], kind: "image", cost: MODEL_COST_PT.image4k, color: "bg-pink-500" },
  { id: "qwen-image", name: "Spart Image", desc: "Spart · 文生图", badges: ["Top"], kind: "image", cost: MODEL_COST_PT.imageStandard, color: "bg-blue-600" },
];

/** 视频旗舰 — HappyHorse + Seedance / 可灵 */
export const VIDEO_PICKER_MODELS: PickerModel[] = [
  { id: "happyhorse-1.1", name: "HappyHorse 1.1", desc: "旗舰视频 · 运动更稳 · 画质升级", badges: ["New", "Top"], kind: "video", cost: MODEL_COST_PT.videoPremium, color: "bg-violet-600" },
  { id: "happyhorse-1.0", name: "HappyHorse 1.0", desc: "经典版 · 高性价比文/图生视频", badges: ["Beta", "1080P"], kind: "video", cost: 48, color: "bg-purple-500" },
  { id: "seedance-2", name: "Seedance 2.0 Pro", desc: "ByteDance · 旗舰画质 · 15s", badges: ["Top", "1080P"], kind: "video", cost: MODEL_COST_PT.videoPremium, color: "bg-hermes" },
  { id: "seedance-2-fast", name: "Seedance 2.0 Fast", desc: "ByteDance · 极速版 · 高性价比", badges: ["Fast", "1080P"], kind: "video", cost: MODEL_COST_PT.videoFast, color: "bg-orange-500" },
  { id: "kling-3", name: "Kling 2.0 Master", desc: "Kuaishou · 旗舰文/图生视频", badges: ["Top", "1080P"], kind: "video", cost: MODEL_COST_PT.videoFlagship, color: "bg-blue-600" },
  { id: "kling-v2-6", name: "Kling 2.1 Master", desc: "Kuaishou · 最新旗舰 · 运动更稳", badges: ["Top", "10s"], kind: "video", cost: 68, color: "bg-indigo-600" },
];

/** Max clip length allowed in the dock settings slider. */
export function maxVideoDuration(modelId: string): number {
  if (modelId.startsWith("seedance") || modelId.startsWith("happyhorse")) return 15;
  return 10;
}
