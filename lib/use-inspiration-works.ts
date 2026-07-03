"use client";

import { useEffect, useState } from "react";
import type { WorkItem } from "./types";
import { getShowcaseWorks } from "./showcase";
import { fetchPublicGalleryWorks, mergeWorksWithPublic } from "./works";

const FALLBACK = getShowcaseWorks();

async function fetchShowcaseWorks(): Promise<WorkItem[]> {
  try {
    const res = await fetch("/api/studio/showcase", { cache: "no-store" });
    if (!res.ok) return FALLBACK;
    const data = (await res.json()) as { items?: WorkItem[] };
    return data.items?.length ? data.items : FALLBACK;
  } catch {
    return FALLBACK;
  }
}

export function useInspirationWorks() {
  const [works, setWorks] = useState<WorkItem[]>(FALLBACK);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void Promise.all([fetchShowcaseWorks(), fetchPublicGalleryWorks()]).then(
      ([showcase, published]) => {
        if (cancelled) return;
        setWorks(mergeWorksWithPublic(showcase, published));
        setLoaded(true);
      }
    );
    return () => {
      cancelled = true;
    };
  }, []);

  return { works, loaded };
}
