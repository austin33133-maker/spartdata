import type { WorkItem } from "./types";
import { getShowcaseEntryById, getShowcaseWorks, showcaseToWorkItem } from "./showcase";
import { WORKS } from "./works";

function allCatalogWorks(): WorkItem[] {
  const map = new Map<string, WorkItem>();
  for (const w of getShowcaseWorks()) map.set(w.id, w);
  for (const w of WORKS) {
    if (!map.has(w.id)) map.set(w.id, w);
  }
  return Array.from(map.values());
}

export function getWorkById(id: string): WorkItem | undefined {
  const fromSeed = WORKS.find((w) => w.id === id);
  if (fromSeed) return fromSeed;
  const entry = getShowcaseEntryById(id);
  return entry ? showcaseToWorkItem(entry) : undefined;
}

export function getSimilarWorks(work: WorkItem, limit = 6): WorkItem[] {
  const pool = allCatalogWorks();
  return pool
    .filter(
      (w) =>
        w.id !== work.id &&
        (w.categoryKey === work.categoryKey ||
          w.tags?.some((t) => work.tags?.includes(t)) ||
          w.modelId === work.modelId)
    )
    .slice(0, limit);
}

export function getWorkNeighbors(id: string): { prev?: WorkItem; next?: WorkItem } {
  const catalog = getShowcaseWorks();
  const idx = catalog.findIndex((w) => w.id === id);
  if (idx >= 0) {
    return {
      prev: idx > 0 ? catalog[idx - 1] : undefined,
      next: idx < catalog.length - 1 ? catalog[idx + 1] : undefined,
    };
  }
  const fallbackIdx = WORKS.findIndex((w) => w.id === id);
  if (fallbackIdx < 0) return {};
  return {
    prev: fallbackIdx > 0 ? WORKS[fallbackIdx - 1] : undefined,
    next: fallbackIdx < WORKS.length - 1 ? WORKS[fallbackIdx + 1] : undefined,
  };
}
