"use client";

import { useEffect, useState } from "react";
import type { ModelItem } from "./types";

export function useCommunityModels() {
  const [models, setModels] = useState<ModelItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/studio/models/community", { cache: "no-store" })
      .then((r) => r.json())
      .then((data: { items?: ModelItem[] }) => {
        if (cancelled) return;
        setModels(data.items || []);
        setLoaded(true);
      })
      .catch(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { models, loaded };
}
