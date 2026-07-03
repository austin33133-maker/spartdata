/** WebUI / SD-style generation options mapped to gateway requests. */
export interface WebUIGenerationOptions {
  size?: string;
  image_url?: string;
  steps?: number;
  cfg_scale?: number;
  seed?: number;
  sampler?: string;
  negative_prompt?: string;
  vae?: string;
}

export function buildSizedPrompt(
  prompt: string,
  negative: string,
  opts: Pick<WebUIGenerationOptions, "steps" | "cfg_scale" | "seed" | "sampler" | "vae">
): string {
  const parts = [prompt.trim()];
  if (negative.trim()) parts.push(`[negative: ${negative.trim()}]`);
  const meta: string[] = [];
  if (opts.steps) meta.push(`steps=${opts.steps}`);
  if (opts.cfg_scale) meta.push(`cfg=${opts.cfg_scale}`);
  if (opts.seed !== undefined) meta.push(`seed=${opts.seed}`);
  if (opts.sampler) meta.push(`sampler=${opts.sampler}`);
  if (opts.vae && opts.vae !== "auto") meta.push(`vae=${opts.vae}`);
  if (meta.length) parts.push(`(${meta.join(", ")})`);
  return parts.join(" ");
}

export function clampDimensions(width: number, height: number): { width: number; height: number; size: string } {
  const w = Math.min(2048, Math.max(512, Math.round(width / 64) * 64));
  const h = Math.min(2048, Math.max(512, Math.round(height / 64) * 64));
  return { width: w, height: h, size: `${w}x${h}` };
}

/** Map compose ratio label (e.g. `4:3 | 1`) to gateway `WxH` size. */
export function ratioLabelToSize(ratioLabel: string, aspectFallback?: string): string {
  const raw = ratioLabel.split("|")[0]?.trim() || aspectFallback?.trim() || "1:1";
  const match = raw.match(/^(\d+)\s*:\s*(\d+)$/);
  if (!match) return "1024x1024";
  const rw = Number(match[1]);
  const rh = Number(match[2]);
  if (!rw || !rh) return "1024x1024";
  const base = 1024;
  const width = rw >= rh ? base : Math.round((base * rw) / rh);
  const height = rw >= rh ? Math.round((base * rh) / rw) : base;
  return clampDimensions(width, height).size;
}

export function estimateWebUICost(width: number, height: number, steps: number): number {
  const pixels = width * height;
  const base = pixels >= 1024 * 1024 ? 3 : 2;
  const stepBonus = steps > 35 ? 1 : 0;
  return base + stepBonus;
}
