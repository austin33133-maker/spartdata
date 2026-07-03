import { SITE } from "./data";
import { DEFAULT_IMAGE_MODEL } from "./creation-models";
import { fetchWithTimeout } from "./fetch-resilience";
import type { WebUIGenerationOptions } from "./webui-options";
import { buildSizedPrompt } from "./webui-options";

export interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}

export interface ChatCompletionResult {
  content: string;
  usage?: { prompt_tokens: number; completion_tokens: number; total_tokens: number };
}

export interface ImageGenerationResult {
  url?: string;
  b64_json?: string;
  revised_prompt?: string;
}

export interface VideoGenerationResult {
  url?: string;
  task_id?: string;
  status?: string;
  revised_prompt?: string;
  error?: string;
}

function getApiKey(userApiKey?: string): string {
  return userApiKey || process.env.SPART_API_KEY || "";
}

/** Require caller Bearer token — used by public /api/v1/* proxy routes. */
export function requireUserApiKey(userApiKey?: string): string {
  const key = userApiKey?.trim();
  if (!key) {
    throw new Error("Authorization Bearer token required");
  }
  return key;
}

function getBaseUrl(): string {
  return SITE.apiBase.replace(/\/$/, "");
}

const API_LIST_TIMEOUT_MS = 20_000;
const API_GEN_TIMEOUT_MS = 120_000;

async function gatewayFetch(
  input: string,
  init: RequestInit,
  timeoutMs = API_GEN_TIMEOUT_MS
): Promise<Response> {
  return fetchWithTimeout(input, init, timeoutMs);
}

export async function listModels(apiKey?: string) {
  const key = getApiKey(apiKey);
  const res = await gatewayFetch(`${getBaseUrl()}/models`, {
    headers: key ? { Authorization: `Bearer ${key}` } : {},
    cache: "no-store",
  }, API_LIST_TIMEOUT_MS);
  if (!res.ok) throw new Error(`Models API error: ${res.status}`);
  return res.json();
}

function extractChatContent(data: Record<string, unknown>): string {
  const choice = (data.choices as Array<{ message?: { content?: string } }> | undefined)?.[0];
  const fromChoice = choice?.message?.content;
  if (typeof fromChoice === "string" && fromChoice.trim()) return fromChoice;

  const text = data.text;
  if (typeof text === "string" && text.trim()) return text;

  const output = data.output;
  if (typeof output === "string" && output.trim()) return output;
  if (output && typeof output === "object") {
    const outText = (output as { text?: string }).text;
    if (typeof outText === "string" && outText.trim()) return outText;
  }

  const message = data.message;
  if (message && typeof message === "object") {
    const msgContent = (message as { content?: string }).content;
    if (typeof msgContent === "string" && msgContent.trim()) return msgContent;
  }

  return "";
}

export async function chatCompletion(
  model: string,
  messages: ChatMessage[],
  apiKey?: string,
  stream = false
): Promise<ChatCompletionResult> {
  const key = getApiKey(apiKey);
  if (!key) {
    return {
      content: "请在设置中配置 API Key，或在 .env.local 中设置 SPART_API_KEY。",
    };
  }

  const res = await gatewayFetch(`${getBaseUrl()}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model, messages, stream }),
  });

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;

  if (!res.ok) {
    throw new Error(
      (data.error as { message?: string } | undefined)?.message ||
        (typeof data.message === "string" ? data.message : "") ||
        `Chat API error: ${res.status}`
    );
  }

  const content = extractChatContent(data);
  if (!content) {
    const errMsg =
      (data.error as { message?: string } | undefined)?.message ||
      (typeof data.message === "string" ? data.message : "");
    if (errMsg) throw new Error(errMsg);
  }

  return {
    content,
    usage: data.usage as ChatCompletionResult["usage"],
  };
}

export async function generateImage(
  prompt: string,
  model = DEFAULT_IMAGE_MODEL,
  apiKey?: string,
  options?: WebUIGenerationOptions
): Promise<ImageGenerationResult> {
  const key = getApiKey(apiKey);
  if (!key) {
    throw new Error("请登录并配置 API Key 后再生成");
  }

  const enrichedPrompt =
    options?.steps || options?.cfg_scale || options?.seed !== undefined || options?.sampler
      ? buildSizedPrompt(prompt, options?.negative_prompt || "", {
          steps: options?.steps,
          cfg_scale: options?.cfg_scale,
          seed: options?.seed,
          sampler: options?.sampler,
          vae: options?.vae,
        })
      : prompt;

  const body: Record<string, unknown> = {
    model,
    prompt: enrichedPrompt,
    n: 1,
    size: options?.size || "1024x1024",
  };
  if (options?.image_url) body.image = options.image_url;
  if (options?.negative_prompt) body.negative_prompt = options.negative_prompt;
  if (options?.steps) body.steps = options.steps;
  if (options?.cfg_scale) body.cfg_scale = options.cfg_scale;
  if (options?.seed !== undefined) body.seed = options.seed;
  if (options?.sampler) body.sampler = options.sampler;

  const res = await gatewayFetch(`${getBaseUrl()}/images/generations`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  if (res.ok) {
    const data = await res.json();
    const item = data.data?.[0];
    if (item?.url || item?.b64_json) return item;
  }

  if (options?.image_url) {
    const edit = await editImage(
      options.image_url,
      enrichedPrompt,
      apiKey,
      model,
      options.size
    );
    if (edit.url || edit.b64_json) return edit;
  }

  // OpenRouter channels often lack /images/generations — use chat + modalities instead.
  if (res.status === 404 || res.status === 503 || res.status === 502) {
    return generateImageViaChat(enrichedPrompt, model, key, options?.image_url);
  }

  const err = await res.json().catch(() => ({}));
  throw new Error(
    (err as { error?: { message?: string } })?.error?.message ||
      `Image API error: ${res.status}`
  );
}

function parseChatImageResult(data: Record<string, unknown>): ImageGenerationResult | null {
  const choice = (data.choices as Array<{ message?: Record<string, unknown> }> | undefined)?.[0]
    ?.message;
  if (!choice) return null;

  const images = choice.images as Array<{ image_url?: { url?: string } }> | undefined;
  const imageUrl = images?.[0]?.image_url?.url;
  if (imageUrl) {
    const match = /^data:image\/[^;]+;base64,(.+)$/i.exec(imageUrl);
    if (match) return { b64_json: match[1] };
    return { url: imageUrl };
  }

  const content = choice.content;
  if (typeof content === "string") {
    const match = /data:image\/[^;]+;base64,([A-Za-z0-9+/=]+)/.exec(content);
    if (match) return { b64_json: match[1] };
  }

  return null;
}

async function generateImageViaChat(
  prompt: string,
  model: string,
  key: string,
  imageRef?: string
): Promise<ImageGenerationResult> {
  const content = imageRef
    ? [
        { type: "text", text: prompt },
        { type: "image_url", image_url: { url: imageRef } },
      ]
    : prompt;
  const res = await gatewayFetch(`${getBaseUrl()}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content }],
      modalities: ["image"],
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(
      (err as { error?: { message?: string } })?.error?.message ||
        `Image chat API error: ${res.status}`
    );
  }

  const data = (await res.json()) as Record<string, unknown>;
  const parsed = parseChatImageResult(data);
  if (parsed) return parsed;

  throw new Error("API 未返回图片，请检查模型是否支持 image 生成");
}

/** OpenAI-compatible image edit / variation */
export async function editImage(
  imageRef: string,
  prompt: string,
  apiKey?: string,
  model = DEFAULT_IMAGE_MODEL,
  size = "1024x1024"
): Promise<ImageGenerationResult> {
  const key = getApiKey(apiKey);
  if (!key) throw new Error("API key required");

  const endpoints = [`${getBaseUrl()}/images/edits`, `${getBaseUrl()}/images/variations`];
  for (const endpoint of endpoints) {
    try {
      const res = await gatewayFetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          prompt,
          image: imageRef,
          n: 1,
          size,
        }),
      });
      if (!res.ok) continue;
      const data = await res.json();
      const item = data.data?.[0];
      if (item?.url || item?.b64_json) return item;
    } catch {
      continue;
    }
  }

  throw new Error("Image edit/variation endpoint unavailable for this model");
}

export async function upscaleImage(
  imageRef: string,
  scale: number,
  apiKey?: string,
  model = DEFAULT_IMAGE_MODEL
): Promise<ImageGenerationResult> {
  const prompt = `Upscale this image ${scale}x with sharp details, preserve composition, photorealistic, no artifacts`;
  return editImage(imageRef, prompt, apiKey, model);
}

export async function removeBackground(
  imageRef: string,
  apiKey?: string,
  model = DEFAULT_IMAGE_MODEL
): Promise<ImageGenerationResult> {
  return editImage(
    imageRef,
    "Remove background completely, transparent or pure white background, keep subject edges clean",
    apiKey,
    model
  );
}

export async function inpaintImage(
  imageRef: string,
  prompt: string,
  apiKey?: string,
  model = DEFAULT_IMAGE_MODEL
): Promise<ImageGenerationResult> {
  return editImage(imageRef, `Inpaint and edit: ${prompt}`, apiKey, model);
}

export async function expandImage(
  imageRef: string,
  apiKey?: string,
  model = DEFAULT_IMAGE_MODEL
): Promise<ImageGenerationResult> {
  return editImage(
    imageRef,
    "Outpaint and expand canvas naturally, extend scene with coherent details, keep subject unchanged",
    apiKey,
    model
  );
}

export async function lineartImage(
  imageRef: string,
  apiKey?: string,
  model = DEFAULT_IMAGE_MODEL
): Promise<ImageGenerationResult> {
  return editImage(
    imageRef,
    "Convert to clean line art, black outlines on white background, manga style, no shading",
    apiKey,
    model
  );
}

export async function swapBackground(
  imageRef: string,
  backgroundPrompt: string,
  apiKey?: string,
  model = DEFAULT_IMAGE_MODEL
): Promise<ImageGenerationResult> {
  return editImage(
    imageRef,
    `Replace background with: ${backgroundPrompt}. Keep subject sharp with clean edges.`,
    apiKey,
    model
  );
}

export async function productRefineImage(
  imageRef: string,
  apiKey?: string,
  model = DEFAULT_IMAGE_MODEL
): Promise<ImageGenerationResult> {
  return editImage(
    imageRef,
    "E-commerce product photo refinement: studio lighting, crisp edges, neutral backdrop, commercial quality",
    apiKey,
    model
  );
}

function parseApiError(data: unknown, fallback: string): string {
  if (!data || typeof data !== "object") return fallback;
  const obj = data as Record<string, unknown>;
  const err = obj.error;
  if (typeof err === "string" && err.trim()) return err;
  if (err && typeof err === "object") {
    const msg = (err as { message?: string }).message;
    if (msg?.trim()) return msg;
  }
  const msg = obj.message;
  if (typeof msg === "string" && msg.trim()) {
    if (msg.includes("ModelNotOpen")) {
      return "火山方舟账号尚未开通 Seedance 2.0 模型。请登录 console.volcengine.com → 火山方舟 → 开通管理 → 开通 doubao-seedance-2-0-260128";
    }
    if (msg.includes("insufficient_user_quota")) {
      return "账户额度不足，请前往控制台充值后再试";
    }
    return msg;
  }
  return fallback;
}

function extractVideoUrl(data: Record<string, unknown>): string | undefined {
  const metadata = data.metadata;
  if (metadata && typeof metadata === "object") {
    const url = (metadata as { url?: string }).url;
    if (url) return url;
  }
  if (typeof data.url === "string" && data.url) return data.url;
  const nested = data.data;
  if (Array.isArray(nested)) {
    const first = nested[0] as Record<string, unknown> | undefined;
    if (typeof first?.url === "string") return first.url;
    if (typeof first?.video_url === "string") return first.video_url;
  } else if (nested && typeof nested === "object") {
    const d = nested as Record<string, unknown>;
    if (typeof d.url === "string") return d.url;
    if (typeof d.video_url === "string") return d.video_url;
  }
  const output = data.output as { video_url?: string } | undefined;
  if (output?.video_url) return output.video_url;
  return undefined;
}

function mapVideoStatus(raw: unknown): string {
  const status = String(raw || "processing").toLowerCase();
  if (["completed", "succeeded", "success"].includes(status)) return "completed";
  if (["failed", "failure", "error", "cancelled", "canceled"].includes(status)) return "failed";
  return "processing";
}

export async function pollVideoTask(
  taskId: string,
  apiKey?: string,
  model = "seedance-2"
): Promise<VideoGenerationResult> {
  const key = getApiKey(apiKey);
  if (!key) return { error: "API key required", status: "failed" };

  const urls = [
    `${getBaseUrl()}/video/generations/${encodeURIComponent(taskId)}`,
    `${getBaseUrl()}/videos/${encodeURIComponent(taskId)}`,
  ];

  for (const url of urls) {
    try {
      const res = await gatewayFetch(url, {
        headers: { Authorization: `Bearer ${key}` },
        cache: "no-store",
      });
      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (!res.ok) {
        const err = parseApiError(data, `Video poll failed (${res.status})`);
        if (res.status >= 500) continue;
        return { error: err, status: "failed", task_id: taskId };
      }

      const status = mapVideoStatus(data.status);
      const videoUrl = extractVideoUrl(data);
      if (videoUrl || status === "completed") {
        return { url: videoUrl, status: "completed", task_id: taskId };
      }
      if (status === "failed") {
        return {
          error: parseApiError(data.error ?? data, "Video task failed"),
          status: "failed",
          task_id: taskId,
        };
      }
      return { status: "processing", task_id: taskId };
    } catch {
      continue;
    }
  }

  return { status: "processing", task_id: taskId };
}

/** Video generation via New API (Doubao / Kling OpenAI-compatible task routes). */
export async function generateVideo(
  prompt: string,
  model = "kling-v2-6",
  apiKey?: string,
  options?: {
    aspect_ratio?: string;
    duration?: number;
    image_url?: string;
    end_image_url?: string;
    effect_id?: string;
  }
): Promise<VideoGenerationResult> {
  const key = getApiKey(apiKey);
  if (!key) {
    return {
      url: undefined,
      error: "Configure API Key in settings or SPART_API_KEY",
      revised_prompt: prompt,
    };
  }

  const ratio = options?.aspect_ratio || "16:9";
  const duration = options?.duration || 5;
  const metadata: Record<string, unknown> = {
    ratio,
    duration,
    resolution: "720p",
  };
  if (options?.effect_id) metadata.effect_id = options.effect_id;
  if (options?.image_url) {
    metadata.content = [
      { type: "image_url", image_url: { url: options.image_url } },
    ];
  }
  if (options?.end_image_url) {
    metadata.end_image_url = options.end_image_url;
  }

  const body: Record<string, unknown> = {
    model,
    prompt,
    seconds: String(duration),
    metadata,
  };

  const endpoints = [`${getBaseUrl()}/video/generations`, `${getBaseUrl()}/videos`];
  let lastError = "Video endpoint unavailable — check model or channel config";

  for (const endpoint of endpoints) {
    try {
      const res = await gatewayFetch(endpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
      if (!res.ok) {
        lastError = parseApiError(data, `Video API error (${res.status})`);
        continue;
      }

      const url = extractVideoUrl(data);
      if (url) return { url, revised_prompt: prompt, status: "completed" };

      const taskId =
        (typeof data.id === "string" && data.id) ||
        (typeof data.task_id === "string" && data.task_id) ||
        (typeof data.generateUuid === "string" && data.generateUuid) ||
        undefined;
      if (taskId) {
        return {
          task_id: taskId,
          status: mapVideoStatus(data.status) === "failed" ? "failed" : "processing",
          revised_prompt: prompt,
          error: mapVideoStatus(data.status) === "failed" ? parseApiError(data.error ?? data, lastError) : undefined,
        };
      }

      lastError = parseApiError(data, lastError);
    } catch (e) {
      lastError = e instanceof Error ? e.message : lastError;
    }
  }

  return {
    error: lastError,
    revised_prompt: prompt,
    status: "failed",
  };
}

export async function proxyChat(body: unknown, apiKey?: string) {
  const key = requireUserApiKey(apiKey);
  const res = await gatewayFetch(`${getBaseUrl()}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return { status: res.status, data };
}

export async function proxyModels(apiKey?: string) {
  const key = requireUserApiKey(apiKey);
  const res = await gatewayFetch(`${getBaseUrl()}/models`, {
    headers: { Authorization: `Bearer ${key}` },
    cache: "no-store",
  }, API_LIST_TIMEOUT_MS);
  const data = await res.json();
  return { status: res.status, data };
}
