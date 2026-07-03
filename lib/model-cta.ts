import type { ModelItem } from "./types";

export type ModelCtaKey =
  | "useWebui"
  | "useModel"
  | "useTemplate"
  | "useEffect"
  | "useApp"
  | "runWorkflow";

export function getModelCtaKey(model: ModelItem): ModelCtaKey {
  if (model.type === "video") return "useEffect";
  if (model.type === "template") return "useTemplate";
  if (model.type === "ai-app") return "useApp";
  if (model.type === "workflow") return "runWorkflow";
  if (model.type === "lora" && model.exclusive) return "useModel";
  if (model.type === "checkpoint" && model.downloads > 10000) return "useWebui";
  return "useModel";
}

export function getModelCtaHref(model: ModelItem): string {
  switch (getModelCtaKey(model)) {
    case "useEffect":
      return `/video-generate?effect=${model.id}&model=${model.id}`;
    case "useTemplate":
      return `/ai-tool/image-generator?modelid=${model.id}&tab=image`;
    case "useApp":
    case "runWorkflow":
      return `/workflow?wf=${model.id}`;
    case "useWebui":
      return `/generate?model=${model.id}`;
    default:
      return `/ai-tool/image-generator?modelid=${model.id}`;
  }
}

export function getTypeBadgeKey(model: ModelItem): string {
  const map: Record<string, string> = {
    checkpoint: "Checkpoint",
    lora: "LoRA",
    template: "Template",
    video: "Video FX",
    workflow: "Workflow",
    "ai-app": "AI App",
  };
  return map[model.type] || "Model";
}
