"use client";

import { useCallback, useEffect, useState } from "react";
import { DEFAULT_CHAT_MODEL, STUDIO_CHAT_CATALOG, type ChatModelOption } from "./chat-models";
import type { StudioModelCatalog } from "./studio-models-catalog";

const CATALOG_URL = "/api/studio/models/catalog";

export function useLiveChatModels(_apiKey?: string) {
  const [chatModels, setChatModels] = useState<ChatModelOption[]>(STUDIO_CHAT_CATALOG);
  const [source, setSource] = useState<"api" | "fallback">("fallback");
  const [loading, setLoading] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(CATALOG_URL, { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const catalog = (await res.json()) as StudioModelCatalog;
      setChatModels(catalog.chat.length ? catalog.chat : []);
      setSource(catalog.source === "newapi" ? "api" : "fallback");
    } catch {
      setChatModels([]);
      setSource("fallback");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { chatModels, source, loading, reload };
}

export function resolveChatModelId(currentId: string, models: ChatModelOption[]): string {
  if (models.some((m) => m.id === currentId)) return currentId;
  return models[0]?.id ?? DEFAULT_CHAT_MODEL;
}
