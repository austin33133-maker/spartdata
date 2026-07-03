import { removeBackground, upscaleImage, type ImageGenerationResult } from "./api";

export interface BatchJobItem {
  id: string;
  name: string;
  status: "pending" | "running" | "done" | "error";
  resultUrl?: string;
  error?: string;
}

export type BatchOp = "remove-bg" | "upscale-2x";

function resultUrl(result: ImageGenerationResult): string | undefined {
  if (result.url) return result.url;
  if (result.b64_json) return `data:image/png;base64,${result.b64_json}`;
  return undefined;
}

export async function runBatchWorkflow(
  images: string[],
  op: BatchOp,
  apiKey?: string,
  onItem?: (item: BatchJobItem) => void
): Promise<BatchJobItem[]> {
  const results: BatchJobItem[] = [];

  for (let i = 0; i < images.length; i++) {
    const id = `batch-${i}`;
    const name = `图片 ${i + 1}`;
    onItem?.({ id, name, status: "running" });
    try {
      const result =
        op === "remove-bg"
          ? await removeBackground(images[i], apiKey)
          : await upscaleImage(images[i], 2, apiKey);
      const url = resultUrl(result);
      if (!url) throw new Error("No output");
      const done: BatchJobItem = { id, name, status: "done", resultUrl: url };
      results.push(done);
      onItem?.(done);
    } catch (e) {
      const failed: BatchJobItem = {
        id,
        name,
        status: "error",
        error: e instanceof Error ? e.message : "Failed",
      };
      results.push(failed);
      onItem?.(failed);
    }
  }

  return results;
}
