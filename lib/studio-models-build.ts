import { listModels } from "./api";
import {
  STUDIO_CHAT_CATALOG,
  type ChatModelOption,
} from "./chat-models";
import type { ComposeModelEntry } from "./compose-models";
import { fetchEnabledChannelModelIds } from "./newapi-admin-bridge";
import {
  classifyModelId,
  isChatModelId,
  matchesChatCatalog,
  matchesPickerCatalog,
  parseModelsResponse,
} from "./live-models";
import {
  IMAGE_PICKER_MODELS,
  VIDEO_PICKER_MODELS,
  type PickerModel,
} from "./creation-models";
import type { StudioModelCatalog } from "./studio-models-catalog";

function toComposeEntry(picker: PickerModel): ComposeModelEntry {
  return {
    label: picker.name,
    id: picker.id,
    description: picker.desc,
    vip: picker.badges.some((b) => /top|vip|旗舰/i.test(b)),
    badge: picker.badges.some((b) => /new/i.test(b))
      ? "new"
      : picker.badges.some((b) => /beta|fast/i.test(b))
        ? "beta"
        : undefined,
  };
}

export function resolveLivePickerModelsFromIds(
  modelIds: string[],
  fallback: PickerModel[],
  kind: "image" | "video",
  max = 8
): PickerModel[] {
  const pool = modelIds.filter((id) => classifyModelId(id) === kind);
  if (pool.length === 0) return [];

  const resolved: PickerModel[] = [];
  const used = new Set<string>();

  for (const picker of fallback) {
    const exact = pool.find((id) => !used.has(id) && id.toLowerCase() === picker.id.toLowerCase());
    const match =
      exact ??
      pool.find((id) => !used.has(id) && matchesPickerCatalog(id, picker));
    if (match) {
      used.add(match);
      resolved.push({
        ...picker,
        id: match.toLowerCase() === picker.id.toLowerCase() ? picker.id : match,
      });
    }
  }

  return resolved.slice(0, max);
}

export function resolveLiveChatModelsFromIds(
  modelIds: string[],
  fallback: ChatModelOption[] = STUDIO_CHAT_CATALOG,
  max = 8
): ChatModelOption[] {
  const pool = modelIds.filter((id) => isChatModelId(id));
  if (pool.length === 0) return [];

  const resolved: ChatModelOption[] = [];
  const used = new Set<string>();

  for (const model of fallback) {
    const exact = pool.find(
      (id) =>
        !used.has(id) &&
        (id.toLowerCase() === model.apiId.toLowerCase() ||
          id.toLowerCase() === model.id.toLowerCase())
    );
    const match =
      exact ?? pool.find((id) => !used.has(id) && matchesChatCatalog(id, model));
    if (match) {
      used.add(match);
      resolved.push({ ...model, id: model.id, apiId: match });
    }
  }

  return resolved.slice(0, max);
}

export function buildStudioModelCatalog(modelIds: string[]): StudioModelCatalog {
  const image = resolveLivePickerModelsFromIds(modelIds, IMAGE_PICKER_MODELS, "image");
  const video = resolveLivePickerModelsFromIds(modelIds, VIDEO_PICKER_MODELS, "video");
  const chat = resolveLiveChatModelsFromIds(modelIds, STUDIO_CHAT_CATALOG);

  return {
    image: image.map(toComposeEntry),
    video: video.map(toComposeEntry),
    chat,
    modelIds,
    source: "newapi",
  };
}

/** Fallback when DB channel list is empty — gateway /v1/models via service key. */
export async function fetchGatewayModelIds(): Promise<string[]> {
  try {
    const raw = await listModels(process.env.SPART_API_KEY || undefined);
    return parseModelsResponse(raw).map((m) => m.id);
  } catch {
    return [];
  }
}

export async function fetchStudioModelCatalogFromNewApi(): Promise<StudioModelCatalog> {
  let ids = fetchEnabledChannelModelIds();
  if (ids.length === 0) {
    ids = await fetchGatewayModelIds();
  }
  if (ids.length === 0) {
    return { image: [], video: [], chat: [], modelIds: [], source: "fallback" };
  }
  return buildStudioModelCatalog(ids);
}
