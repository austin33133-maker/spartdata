import { listModels } from "./api";
import { STUDIO_CHAT_CATALOG, isStudioChatModel, prioritizeChatModels, type ChatModelOption } from "./chat-models";
import {
  IMAGE_PICKER_MODELS,
  VIDEO_PICKER_MODELS,
  type PickerModel,
} from "./creation-models";

export interface OpenAIModelEntry {
  id: string;
  object?: string;
  owned_by?: string;
}

const VIDEO_RE =
  /kling|seedance|happyhorse|happy-horse|doubao-seedance|hailuo|vidu|runway|luma|sora|veo|motion|text-to-video/i;
const IMAGE_RE =
  /flux|seedream|dall|midjourney|sd-|stable|imagen|gpt-image|kolors|recraft|qwen-image|wan.*image|z-image/i;
const CHAT_RE =
  /^(gpt-|o1|o3|claude|gemini|deepseek|llama|qwen|mistral|grok|text-|doubao|ernie|glm|moonshot|kimi|hunyuan|spark|minimax)/i;
const NON_CHAT_RE =
  /embedding|whisper|tts|speech|moderation|rerank|search|davinci|babbage|ada-|asr|ocr|translate|mt-|livetranslate|deep-research|gui-plus|character|coder-plus|math-|vl-ocr|omni-flash-realtime|s2s-flash/i;

const COLORS = [
  "bg-orange-500",
  "bg-pink-500",
  "bg-hermes",
  "bg-blue-600",
  "bg-teal-600",
  "bg-cyan-600",
  "bg-emerald-600",
  "bg-amber-600",
  "bg-sky-600",
  "bg-rose-500",
];

/** Curated picker id → patterns that appear in gateway model ids */
const PICKER_MATCH: Record<string, RegExp[]> = {
  "flux-2-pro": [/flux/i, /bfl/i, /black.?forest/i],
  "gpt-image-1": [/gpt-image/i, /dall/i],
  "gemini-image": [/gemini.*image/i, /image.*gemini/i],
  "seedream-45": [/seedream.*4\.?5/i, /seedream-45/i, /seedream45/i],
  "seedream-40": [/seedream.*4\.?0/i, /seedream-40/i, /seedream40/i, /seedream(?!.*4\.?5)/i],
  "qwen-image-pro": [/qwen[-_]?image-2\.0-pro/i, /qwen.*image.*pro/i],
  "qwen-image": [/^qwen[-_]?image-2\.0$/i, /^qwen[-_]?image$/i],
  "seedance-2": [/seedance/i, /doubao-seedance-2-0/i, /doubao-seedance/i],
  "seedance-2-fast": [/seedance.*fast/i, /doubao-seedance-2-0-fast/i],
  "happyhorse-1.1": [/happyhorse.*1\.?1/i, /happy[-_]?horse.*1\.?1/i],
  "happyhorse-1.0": [/happyhorse.*1\.?0/i, /happy[-_]?horse.*1\.?0/i],
  "kling-3": [/kling-v2-master/i, /kling.*master/i, /kling-v3/i],
  "kling-v2-6": [/kling-v2-1-master/i, /kling.*2\.?1/i, /kling.*2\.?6/i],
  "hailuo-2": [/hailuo/i, /minimax.*video/i],
  "vidu-q2": [/vidu/i, /shengshu/i],
  "wan-2.2": [/wan[-_.]?2/i, /wanx/i],
};

const MAX_PICKER = 2;
const MAX_CHAT = 4;

export function classifyModelId(id: string): "image" | "video" | "skip" {
  const lower = id.toLowerCase();
  if (NON_CHAT_RE.test(lower)) return "skip";
  if (IMAGE_RE.test(lower)) return "image";
  if (VIDEO_RE.test(lower)) return "video";
  if (CHAT_RE.test(id) || isChatModelId(id)) return "skip";
  if (/chat|completion|instruct|reasoning|coder|math|search|rerank|thinking|distill/i.test(lower)) {
    return "skip";
  }
  return "skip";
}

function fallbackCost(kind: "image" | "video"): number {
  return kind === "video" ? 100 : 18;
}

export function matchesPickerCatalog(apiId: string, picker: PickerModel): boolean {
  if (apiId.toLowerCase() === picker.id.toLowerCase()) return true;
  const patterns = PICKER_MATCH[picker.id];
  return patterns?.some((re) => re.test(apiId)) ?? false;
}

export function matchesChatCatalog(apiId: string, model: ChatModelOption): boolean {
  const a = apiId.toLowerCase();
  if (a === model.id.toLowerCase() || a === model.apiId.toLowerCase()) return true;
  const aliases = [model.apiId, model.id, model.name].map((s) => s.toLowerCase());
  return aliases.some((alias) => a.includes(alias) || alias.includes(a));
}

export function mapApiModelToPicker(entry: OpenAIModelEntry, index: number): PickerModel | null {
  const kind = classifyModelId(entry.id);
  if (kind === "skip") return null;
  return {
    id: entry.id,
    name: entry.id,
    desc: entry.owned_by ? `${entry.owned_by} · API` : "Gateway model",
    badges: ["API"],
    kind,
    cost: fallbackCost(kind),
    color: COLORS[index % COLORS.length],
  };
}

export function parseModelsResponse(data: unknown): OpenAIModelEntry[] {
  if (!data || typeof data !== "object") return [];
  const root = data as { data?: OpenAIModelEntry[] };
  if (Array.isArray(root.data)) return root.data.filter((m) => m?.id);
  if (Array.isArray(data)) return (data as OpenAIModelEntry[]).filter((m) => m?.id);
  return [];
}

/** Match curated catalog to live gateway ids — use real api id for generation. */
export function resolveLivePickerModels(
  apiEntries: OpenAIModelEntry[],
  fallback: PickerModel[],
  kind: "image" | "video",
  max = MAX_PICKER
): PickerModel[] {
  const pool = apiEntries.filter((e) => classifyModelId(e.id) === kind);
  if (pool.length === 0) return fallback;

  const resolved: PickerModel[] = [];
  const used = new Set<string>();

  for (const picker of fallback) {
    const exact = pool.find(
      (e) => !used.has(e.id) && e.id.toLowerCase() === picker.id.toLowerCase()
    );
    const match = exact ?? pool.find((e) => !used.has(e.id) && matchesPickerCatalog(e.id, picker));
    if (match) {
      used.add(match.id);
      // Prefer gateway alias id when present so model_mapping applies consistently.
      resolved.push({ ...picker, id: match.id.toLowerCase() === picker.id.toLowerCase() ? picker.id : match.id });
    }
  }

  if (resolved.length > 0) return resolved.slice(0, max);

  return pool
    .slice(0, max)
    .map((entry, index) => mapApiModelToPicker(entry, index))
    .filter((m): m is PickerModel => m !== null && m.kind === kind);
}

export function resolveLiveChatModels(
  apiEntries: OpenAIModelEntry[],
  fallback: ChatModelOption[],
  max = MAX_CHAT
): ChatModelOption[] {
  const pool = apiEntries.filter((e) => isChatModelId(e.id) && isStudioChatModel(e.id));
  if (pool.length === 0) return fallback;

  const resolved: ChatModelOption[] = [];
  const used = new Set<string>();

  for (const model of fallback) {
    const exact = pool.find(
      (e) =>
        !used.has(e.id) &&
        (e.id.toLowerCase() === model.apiId.toLowerCase() ||
          e.id.toLowerCase() === model.id.toLowerCase())
    );
    const match =
      exact ?? pool.find((e) => !used.has(e.id) && matchesChatCatalog(e.id, model));
    if (match) {
      used.add(match.id);
      resolved.push({ ...model, apiId: match.id });
    }
  }

  if (resolved.length > 0) return prioritizeChatModels(resolved, max);

  return prioritizeChatModels(
    pool.slice(0, 12).map((entry) => ({
      id: entry.id,
      name: displayNameForChatModel(entry.id),
      apiId: entry.id,
      brand: entry.owned_by || "API",
    }))
  ).slice(0, max);
}

export async function fetchLivePickerModels(apiKey?: string): Promise<{
  image: PickerModel[];
  video: PickerModel[];
  source: "api" | "fallback";
}> {
  if (!apiKey?.trim()) {
    return {
      image: IMAGE_PICKER_MODELS,
      video: VIDEO_PICKER_MODELS,
      source: "fallback",
    };
  }

  try {
    const raw = await listModels(apiKey);
    const entries = parseModelsResponse(raw);
    if (entries.length === 0) {
      return {
        image: IMAGE_PICKER_MODELS,
        video: VIDEO_PICKER_MODELS,
        source: "fallback",
      };
    }

    return {
      image: resolveLivePickerModels(entries, IMAGE_PICKER_MODELS, "image"),
      video: resolveLivePickerModels(entries, VIDEO_PICKER_MODELS, "video"),
      source: "api",
    };
  } catch {
    return {
      image: IMAGE_PICKER_MODELS,
      video: VIDEO_PICKER_MODELS,
      source: "fallback",
    };
  }
}

/** @deprecated Use resolveLivePickerModels — kept for any legacy imports */
export function mergePickerWithFallback(
  live: PickerModel[],
  fallback: PickerModel[]
): PickerModel[] {
  if (live.length === 0) return fallback;
  return live.slice(0, MAX_PICKER);
}

export function isChatModelId(id: string): boolean {
  const lower = id.toLowerCase();
  if (NON_CHAT_RE.test(lower)) return false;
  if (IMAGE_RE.test(lower) || VIDEO_RE.test(lower)) return false;
  if (CHAT_RE.test(id)) return true;
  if (/deepseek|qwen|glm|kimi|moonshot|doubao|claude|gpt-|gemini|llama|mistral|grok|ernie|hunyuan|spark|zhipu|siliconflow|vanchin/i.test(lower)) {
    return true;
  }
  if (/chat|instruct|reasoning|completion/i.test(lower) && !IMAGE_RE.test(lower)) return true;
  return false;
}

export function displayNameForChatModel(id: string): string {
  const lower = id.toLowerCase();
  if (lower.includes("doubao")) return "豆包";
  if (lower.includes("qwen")) return "通义千问";
  if (lower.includes("deepseek")) return "DeepSeek";
  if (lower.includes("claude")) return "Claude";
  if (lower.includes("gpt")) return "GPT";
  if (lower.includes("gemini")) return "Gemini";
  if (lower.includes("glm")) return "GLM";
  if (lower.includes("moonshot") || lower.includes("kimi")) return "Kimi";
  return id;
}

export async function fetchLiveChatModels(apiKey?: string): Promise<{
  models: ChatModelOption[];
  source: "api" | "fallback";
}> {
  if (!apiKey?.trim()) {
    return { models: STUDIO_CHAT_CATALOG, source: "fallback" };
  }

  try {
    const raw = await listModels(apiKey);
    const entries = parseModelsResponse(raw);
    if (entries.length === 0) {
      return { models: STUDIO_CHAT_CATALOG, source: "fallback" };
    }

    return {
      models: resolveLiveChatModels(entries, STUDIO_CHAT_CATALOG),
      source: "api",
    };
  } catch {
    return { models: STUDIO_CHAT_CATALOG, source: "fallback" };
  }
}
