export interface ChatModelOption {
  id: string;
  name: string;
  /** Gateway model id for /v1/chat/completions */
  apiId: string;
  brand: string;
}

/** 文字旗舰 — 直连渠道（New API 渠道勾选为准，此处仅作展示元数据） */
export const STUDIO_CHAT_CATALOG: ChatModelOption[] = [
  { id: "deepseek-v4-flash", name: "DeepSeek V4 Flash", apiId: "deepseek-v4-flash", brand: "DeepSeek" },
  { id: "deepseek-v4-pro", name: "DeepSeek V4 Pro", apiId: "deepseek-v4-pro", brand: "DeepSeek" },
  { id: "deepseek-v4-pro-max", name: "DeepSeek V4 Pro Max", apiId: "deepseek-v4-pro-max", brand: "DeepSeek" },
  { id: "deepseek-chat", name: "DeepSeek Chat", apiId: "deepseek-chat", brand: "DeepSeek" },
  { id: "deepseek-reasoner", name: "DeepSeek Reasoner", apiId: "deepseek-reasoner", brand: "DeepSeek" },
  { id: "qwen-max", name: "通义千问 Max", apiId: "qwen-max", brand: "阿里" },
  { id: "qwen-plus", name: "通义千问 Plus", apiId: "qwen-plus", brand: "阿里" },
  { id: "qwen-turbo", name: "通义千问 Turbo", apiId: "qwen-turbo", brand: "阿里" },
];

export const STUDIO_CHAT_API_IDS = STUDIO_CHAT_CATALOG.map((m) => m.apiId);
const STUDIO_CHAT_ID_SET = new Set(STUDIO_CHAT_API_IDS.map((id) => id.toLowerCase()));

export function isStudioChatModel(apiId: string): boolean {
  const lower = apiId.toLowerCase();
  if (STUDIO_CHAT_ID_SET.has(lower)) return true;
  if (/^deepseek-v4/i.test(lower) || lower === "deepseek-chat" || lower === "deepseek-reasoner") {
    return true;
  }
  if (/^qwen-/i.test(lower) && !/image/i.test(lower)) return true;
  return false;
}

/** @deprecated Use STUDIO_CHAT_CATALOG */
export const BAI_PARITY_CATALOG = STUDIO_CHAT_CATALOG;
export const isBaiChatModel = isStudioChatModel;
export const CHAT_MODELS = STUDIO_CHAT_CATALOG.slice(0, 3);
export const CHAT_MODELS_EXTENDED = STUDIO_CHAT_CATALOG;

export const DEFAULT_CHAT_MODEL = "deepseek-v4-flash";

export const DEFAULT_COMPOSE_LLM_MODEL = "deepseek-v4-flash";

/** 创作框文字 — 展示元数据（实际列表来自 New API 渠道） */
export const COMPOSE_LLM_CATALOG: ChatModelOption[] = STUDIO_CHAT_CATALOG;

export function getChatModel(
  id: string,
  models: ChatModelOption[] = STUDIO_CHAT_CATALOG
): ChatModelOption {
  return models.find((m) => m.id === id) ?? models[0] ?? STUDIO_CHAT_CATALOG[0];
}

export function prioritizeChatModels(models: ChatModelOption[], max = 12): ChatModelOption[] {
  const order = STUDIO_CHAT_API_IDS.map((id) => id.toLowerCase());
  const curated = models.filter((m) => isStudioChatModel(m.apiId));
  const pool = curated.length > 0 ? curated : STUDIO_CHAT_CATALOG;
  return [...pool]
    .sort((a, b) => order.indexOf(a.apiId.toLowerCase()) - order.indexOf(b.apiId.toLowerCase()))
    .slice(0, max);
}
