"use client";

import { useCallback, useEffect, useState } from "react";
import type { PickerModel } from "./creation-models";
import {
  EMPTY_STUDIO_MODEL_CATALOG,
  type StudioModelCatalog,
} from "./studio-models-catalog";

const CATALOG_URL = "/api/studio/models/catalog";

function composeToPicker(
  entries: { id: string; label: string; description: string }[],
  kind: "image" | "video"
): PickerModel[] {
  return entries.map((entry, index) => ({
    id: entry.id,
    name: entry.label,
    desc: entry.description,
    badges: ["API"],
    kind,
    cost: kind === "video" ? 100 : 18,
    color: index % 2 === 0 ? "bg-hermes" : "bg-orange-500",
  }));
}

export function useLiveModels(_apiKey?: string) {
  const [imageModels, setImageModels] = useState<PickerModel[]>([]);
  const [videoModels, setVideoModels] = useState<PickerModel[]>([]);
  const [source, setSource] = useState<"api" | "fallback">("fallback");
  const [loading, setLoading] = useState(false);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(CATALOG_URL, { cache: "no-store" });
      if (!res.ok) throw new Error(String(res.status));
      const catalog = (await res.json()) as StudioModelCatalog;
      setImageModels(composeToPicker(catalog.image, "image"));
      setVideoModels(composeToPicker(catalog.video, "video"));
      setSource(catalog.source === "newapi" ? "api" : "fallback");
    } catch {
      setImageModels([]);
      setVideoModels([]);
      setSource("fallback");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { imageModels, videoModels, source, loading, reload };
}
