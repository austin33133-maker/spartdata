import type { ChatModelOption } from "./chat-models";
import type { ComposeModelEntry } from "./compose-models";

export interface StudioModelCatalog {
  image: ComposeModelEntry[];
  video: ComposeModelEntry[];
  chat: ChatModelOption[];
  /** Raw model ids from enabled New API channels */
  modelIds: string[];
  source: "newapi" | "fallback";
}

export const EMPTY_STUDIO_MODEL_CATALOG: StudioModelCatalog = {
  image: [],
  video: [],
  chat: [],
  modelIds: [],
  source: "fallback",
};
