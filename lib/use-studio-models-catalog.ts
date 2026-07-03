"use client";

import { useCallback, useEffect, useState } from "react";
import {
  EMPTY_STUDIO_MODEL_CATALOG,
  type StudioModelCatalog,
} from "./studio-models-catalog";

const CATALOG_URL = "/api/studio/models/catalog";

export function useStudioModelsCatalog() {
  const [catalog, setCatalog] = useState<StudioModelCatalog>(EMPTY_STUDIO_MODEL_CATALOG);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(CATALOG_URL, { cache: "no-store" });
      if (!res.ok) throw new Error(`catalog ${res.status}`);
      const data = (await res.json()) as StudioModelCatalog;
      setCatalog({
        image: data.image ?? [],
        video: data.video ?? [],
        chat: data.chat ?? [],
        modelIds: data.modelIds ?? [],
        source: data.source ?? "fallback",
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "catalog failed");
      setCatalog(EMPTY_STUDIO_MODEL_CATALOG);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { catalog, loading, error, reload };
}
