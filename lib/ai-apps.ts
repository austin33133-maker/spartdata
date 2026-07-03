export type AiAppCategory = "image" | "commerce";

export type AiAppOp =
  | "upscale"
  | "remove-bg"
  | "inpaint"
  | "expand"
  | "lineart"
  | "swap-bg"
  | "product-refine";

export interface AiAppTool {
  id: string;
  category: AiAppCategory;
  nameKey: string;
  descKey: string;
  model: string;
  cost: number;
  op: AiAppOp;
  maxScale?: number;
  needsPrompt?: boolean;
}

export const AI_APP_TOOLS: AiAppTool[] = [
  {
    id: "upscale",
    category: "image",
    nameKey: "upscale",
    descKey: "upscaleDesc",
    model: "flux-2-pro",
    cost: 2,
    op: "upscale",
    maxScale: 4,
  },
  {
    id: "remove-bg",
    category: "image",
    nameKey: "removeBg",
    descKey: "removeBgDesc",
    model: "flux-2-pro",
    cost: 2,
    op: "remove-bg",
  },
  {
    id: "inpaint",
    category: "image",
    nameKey: "inpaint",
    descKey: "inpaintDesc",
    model: "flux-2-pro",
    cost: 3,
    op: "inpaint",
    needsPrompt: true,
  },
  {
    id: "expand",
    category: "image",
    nameKey: "expand",
    descKey: "expandDesc",
    model: "flux-2-pro",
    cost: 2,
    op: "expand",
  },
  {
    id: "lineart",
    category: "image",
    nameKey: "lineart",
    descKey: "lineartDesc",
    model: "flux-2-pro",
    cost: 2,
    op: "lineart",
  },
  {
    id: "swap-bg",
    category: "commerce",
    nameKey: "swapBg",
    descKey: "swapBgDesc",
    model: "flux-2-pro",
    cost: 3,
    op: "swap-bg",
    needsPrompt: true,
  },
  {
    id: "product-refine",
    category: "commerce",
    nameKey: "productRefine",
    descKey: "productRefineDesc",
    model: "flux-2-pro",
    cost: 3,
    op: "product-refine",
  },
];

export function getAiApp(id: string): AiAppTool | undefined {
  return AI_APP_TOOLS.find((t) => t.id === id);
}
