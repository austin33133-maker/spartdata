import type { WorkItem } from "./types";
import { getShowcaseWorks } from "./showcase";
import { seedWorks } from "./catalog-seed";

export const WORKS: WorkItem[] = seedWorks(getShowcaseWorks(), 64);

export async function fetchPublicGalleryWorks(): Promise<WorkItem[]> {
  try {
    const res = await fetch("/api/studio/gallery", { cache: "no-store" });
    if (!res.ok) return [];
    const data = (await res.json()) as { items?: WorkItem[] };
    return data.items || [];
  } catch {
    return [];
  }
}

export function mergeWorksWithPublic(seed: WorkItem[], published: WorkItem[]): WorkItem[] {
  const map = new Map<string, WorkItem>();
  for (const w of published) map.set(w.id, w);
  for (const w of seed) {
    if (!map.has(w.id)) map.set(w.id, w);
  }
  return Array.from(map.values());
}

export function getWorksFiltered(opts: {
  items?: WorkItem[];
  category?: string;
  searchQuery?: string;
  sort?: string;
  sortRecommend?: string;
  sortNew?: string;
  sortHot?: string;
  allLabel?: string;
  categoryKey?: string;
}): WorkItem[] {
  let items = [...(opts.items ?? WORKS)];
  const {
    category = "",
    searchQuery = "",
    sort,
    sortRecommend,
    sortNew,
    sortHot,
    allLabel = "All",
    categoryKey,
  } = opts;

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    items = items.filter(
      (w) =>
        w.title.toLowerCase().includes(q) ||
        w.author.toLowerCase().includes(q) ||
        w.modelName.toLowerCase().includes(q) ||
        w.category.includes(q) ||
        (w.tags?.some((tag) => tag.toLowerCase().includes(q)) ?? false)
    );
  }

  if (categoryKey && categoryKey !== "all") {
    items = items.filter((w) => w.categoryKey === categoryKey);
  } else if (category && category !== allLabel) {
    items = items.filter(
      (w) =>
        w.category === category ||
        w.tags?.some((tag) => tag.includes(category)) ||
        w.title.includes(category)
    );
  }

  if (sort === sortHot) {
    items.sort((a, b) => b.likes - a.likes);
  } else if (sort === sortNew) {
    items.reverse();
  }

  return items;
}
