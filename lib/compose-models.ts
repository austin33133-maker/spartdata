export interface ComposeModelEntry {
  label: string;
  id: string;
  description: string;
  vip?: boolean;
  /** 堆友式角标 */
  badge?: "new" | "beta";
}

/** d.design 图片模型 — 直连渠道各 2 款顶配 */
export const COMPOSE_IMAGE_MODELS: ComposeModelEntry[] = [
  {
    label: "Seedream 4.5",
    id: "seedream-45",
    description: "超清写实 · 商品/海报 · 主体一致",
    vip: true,
  },
];

/** d.design 视频模型 — HappyHorse + Seedance / 可灵 */
export const COMPOSE_VIDEO_MODELS: ComposeModelEntry[] = [
  {
    label: "HappyHorse 1.1",
    id: "happyhorse-1.1",
    description: "旗舰视频 · 运动更稳 · 画质升级",
    badge: "new",
  },
  {
    label: "HappyHorse 1.0",
    id: "happyhorse-1.0",
    description: "经典版 · 高性价比文/图生视频",
    badge: "beta",
  },
  {
    label: "Seedance 2.0 Pro",
    id: "seedance-2",
    description: "火山方舟 · 旗舰画质 · 15s 长镜头",
    vip: true,
  },
  {
    label: "Seedance 2.0 Fast",
    id: "seedance-2-fast",
    description: "火山方舟 · 极速版 · 高性价比",
    badge: "beta",
  },
  {
    label: "Kling 2.0 Master",
    id: "kling-3",
    description: "可灵 · 旗舰文/图生视频 · 1080P",
    vip: true,
  },
  {
    label: "Kling 2.1 Master",
    id: "kling-v2-6",
    description: "可灵 · 最新旗舰 · 运动更稳",
    vip: true,
  },
];

export const COMPOSE_VIDEO_INPUT_MODES = [
  { id: "text-image", label: "文/图生视频" },
  { id: "text", label: "文生视频" },
  { id: "image", label: "图生视频" },
] as const;

export type ComposeVideoInputModeId = (typeof COMPOSE_VIDEO_INPUT_MODES)[number]["id"];

export const COMPOSE_FLAGSHIP_MODELS: ComposeModelEntry[] = [
  { label: "旗舰", id: "qwen-image", description: "默认旗舰模型" },
  { label: "HappyHorse 1.1", id: "happyhorse-1.1", description: "视频旗舰" },
  { label: "Seedream 4.5", id: "seedream-45", description: "图片旗舰" },
  { label: "Seedance 2.0", id: "seedance-2", description: "视频备选" },
];

export const COMPOSE_VIDEO_DURATIONS = ["5s", "10s", "15s"] as const;
export const COMPOSE_ASPECT_RATIOS = ["16:9", "9:16", "1:1", "4:3"] as const;

export function composeModelsForMode(
  mode: "image" | "video" | "agent" | "text" | "avatar"
): readonly ComposeModelEntry[] {
  /** @deprecated Use useStudioModelsCatalog() — New API channel list is source of truth */
  if (mode === "video") return [];
  if (mode === "image") return [];
  return [];
}

export function getComposeVideoInputMode(id: ComposeVideoInputModeId) {
  return COMPOSE_VIDEO_INPUT_MODES.find((m) => m.id === id) ?? COMPOSE_VIDEO_INPUT_MODES[0];
}
