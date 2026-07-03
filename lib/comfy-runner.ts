import {
  expandImage,
  generateImage,
  removeBackground,
  upscaleImage,
  type ImageGenerationResult,
} from "./api";
import type { ComfyNode } from "./comfy-nodes";
import type { WorkflowRunStep } from "./workflow-runner";

const PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='512' height='512'%3E%3Crect fill='%23e8ecf1' width='512' height='512'/%3E%3C/svg%3E";

function resultUrl(result: ImageGenerationResult): string | undefined {
  if (result.url) return result.url;
  if (result.b64_json) return `data:image/png;base64,${result.b64_json}`;
  return undefined;
}

/** Execute nodes left-to-right by x position (Liblib-style linear Comfy graph). */
export async function runComfyGraph(
  nodes: ComfyNode[],
  apiKey?: string,
  onStep?: (step: WorkflowRunStep) => void
): Promise<{ url?: string; error?: string }> {
  const sorted = [...nodes].sort((a, b) => a.x - b.x);
  let current: string | undefined;
  let prompt = "high quality image, detailed";

  for (const node of sorted) {
    onStep?.({ id: node.id, label: node.label, status: "running" });
    try {
      let result: ImageGenerationResult;

      switch (node.type) {
        case "load_image":
          current = node.imageUrl || current;
          onStep?.({ id: node.id, label: node.label, status: "done" });
          continue;
        case "prompt":
          prompt = node.prompt || prompt;
          onStep?.({ id: node.id, label: node.label, status: "done" });
          continue;
        case "ksampler":
          result = await generateImage(prompt, "flux-2-pro", apiKey, {
            image_url: current,
            steps: 28,
            cfg_scale: 7,
          });
          break;
        case "remove_bg":
          result = await removeBackground(current || PLACEHOLDER, apiKey);
          break;
        case "upscale":
          result = await upscaleImage(current || PLACEHOLDER, node.scale || 2, apiKey);
          break;
        case "save":
          onStep?.({ id: node.id, label: node.label, status: "done" });
          return { url: current };
        default:
          continue;
      }

      const url = resultUrl(result);
      if (!url) {
        onStep?.({ id: node.id, label: node.label, status: "error" });
        return { error: `${node.label} 未返回图片` };
      }
      current = url;
      onStep?.({ id: node.id, label: node.label, status: "done" });
    } catch (e) {
      onStep?.({ id: node.id, label: node.label, status: "error" });
      return { error: e instanceof Error ? e.message : "节点执行失败" };
    }
  }

  return { url: current };
}
