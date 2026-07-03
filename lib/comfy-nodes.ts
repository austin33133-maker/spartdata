export type ComfyNodeType =
  | "load_image"
  | "prompt"
  | "ksampler"
  | "upscale"
  | "remove_bg"
  | "save";

export interface ComfyNode {
  id: string;
  type: ComfyNodeType;
  label: string;
  x: number;
  y: number;
  prompt?: string;
  imageUrl?: string;
  scale?: number;
}

export const NODE_PALETTE: { type: ComfyNodeType; label: string; desc: string }[] = [
  { type: "load_image", label: "Load Image", desc: "输入参考图" },
  { type: "prompt", label: "CLIP Text", desc: "正向提示词" },
  { type: "ksampler", label: "KSampler", desc: "采样生图" },
  { type: "remove_bg", label: "Remove BG", desc: "抠图" },
  { type: "upscale", label: "Upscale", desc: "高清放大" },
  { type: "save", label: "Save Image", desc: "输出" },
];

export const DEFAULT_GRAPH: ComfyNode[] = [
  { id: "n1", type: "prompt", label: "CLIP Text", x: 40, y: 80, prompt: "product photo, studio lighting" },
  { id: "n2", type: "ksampler", label: "KSampler", x: 280, y: 80 },
  { id: "n3", type: "upscale", label: "Upscale 2×", x: 520, y: 80, scale: 2 },
  { id: "n4", type: "save", label: "Save Image", x: 760, y: 80 },
];

export function createNode(type: ComfyNodeType, index: number): ComfyNode {
  const meta = NODE_PALETTE.find((p) => p.type === type)!;
  return {
    id: `n-${Date.now()}-${index}`,
    type,
    label: meta.label,
    x: 40 + (index % 3) * 200,
    y: 40 + Math.floor(index / 3) * 120,
    prompt: type === "prompt" ? "beautiful portrait, 8k" : undefined,
    scale: type === "upscale" ? 2 : undefined,
  };
}
