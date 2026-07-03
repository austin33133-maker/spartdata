import {
  expandImage,
  generateImage,
  productRefineImage,
  removeBackground,
  upscaleImage,
  type ImageGenerationResult,
} from "./api";

export interface WorkflowRunStep {
  id: string;
  label: string;
  status: "pending" | "running" | "done" | "error";
}

type StepCallback = (step: WorkflowRunStep) => void;

interface WorkflowDef {
  id: string;
  steps: { id: string; label: string; run: (input: string | undefined, apiKey?: string) => Promise<ImageGenerationResult> }[];
}

const PLACEHOLDER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='512' height='512'%3E%3Crect fill='%23e8ecf1' width='512' height='512'/%3E%3C/svg%3E";

const WORKFLOWS: Record<string, WorkflowDef> = {
  "wf-remove-bg-upscale": {
    id: "wf-remove-bg-upscale",
    steps: [
      {
        id: "remove-bg",
        label: "Remove BG",
        run: (input, key) => removeBackground(input || PLACEHOLDER, key),
      },
      {
        id: "upscale",
        label: "Upscale 2×",
        run: (input, key) => upscaleImage(input || PLACEHOLDER, 2, key),
      },
    ],
  },
  "wf-ecom-refine": {
    id: "wf-ecom-refine",
    steps: [
      {
        id: "refine",
        label: "Product refine",
        run: (input, key) => productRefineImage(input || PLACEHOLDER, key),
      },
      {
        id: "expand",
        label: "Canvas expand",
        run: (input, key) => expandImage(input || PLACEHOLDER, key),
      },
    ],
  },
};

function defaultWorkflow(modelId: string): WorkflowDef {
  return {
    id: modelId,
    steps: [
      {
        id: "generate",
        label: "Generate",
        run: (_input, key) =>
          generateImage("Professional studio product photo, high detail", "flux-2-pro", key),
      },
      {
        id: "refine",
        label: "Refine",
        run: (input, key) => productRefineImage(input || PLACEHOLDER, key),
      },
    ],
  };
}

function resolveWorkflow(modelId: string): WorkflowDef {
  return WORKFLOWS[modelId] || defaultWorkflow(modelId);
}

function resultUrl(result: ImageGenerationResult): string | undefined {
  if (result.url) return result.url;
  if (result.b64_json) return `data:image/png;base64,${result.b64_json}`;
  return undefined;
}

export async function runWorkflowById(
  modelId: string,
  apiKey?: string,
  onStep?: StepCallback
): Promise<{ url?: string; error?: string }> {
  const def = resolveWorkflow(modelId);
  let current: string | undefined;

  for (const step of def.steps) {
    onStep?.({ id: step.id, label: step.label, status: "running" });
    try {
      const result = await step.run(current, apiKey);
      const url = resultUrl(result);
      if (!url) {
        onStep?.({ id: step.id, label: step.label, status: "error" });
        return { error: "Step returned no image" };
      }
      current = url;
      onStep?.({ id: step.id, label: step.label, status: "done" });
    } catch (e) {
      onStep?.({ id: step.id, label: step.label, status: "error" });
      return { error: e instanceof Error ? e.message : "Workflow step failed" };
    }
  }

  return { url: current };
}
