import type { WorkItem } from "./types";
import showcaseData from "@/data/showcase.json";
import type { LocaleCode } from "./i18n/types";
import { regionalFeaturedId } from "./showcase-regional";
import { resolveWorkTitle } from "./spart-themes";
import { buildSameStyleHref } from "./work-feed-actions";

export interface ShowcaseEntry {
  id: string;
  title: string;
  author: string;
  authorId: string;
  likes: number;
  modelId: string;
  modelName: string;
  category: string;
  categoryKey: string;
  tags?: string[];
  featured?: boolean;
  costPt?: number;
  fallbackImageUrl: string;
  params: WorkItem["params"];
}

const ENTRIES = showcaseData.items as ShowcaseEntry[];

export function showcaseImagePath(id: string): string {
  return `/showcase/${id}.png`;
}

export function showcaseWebpPath(id: string): string {
  return `/showcase/${id}.webp`;
}

/** 展示用图片 — 优先 WebP，失败再 PNG / 远程兜底 */
export function resolveShowcaseImageSrc(id: string): string {
  return showcaseWebpPath(id);
}

export function showcaseVideoPath(id: string): string {
  return `/showcase/${id}.mp4`;
}

export function getShowcaseEntries(): ShowcaseEntry[] {
  return ENTRIES;
}

export function getShowcaseEntryById(id: string): ShowcaseEntry | undefined {
  return ENTRIES.find((e) => e.id === id);
}

export function getFeaturedShowcase(locale?: LocaleCode): ShowcaseEntry {
  const id = locale ? regionalFeaturedId(locale) : undefined;
  if (id) {
    const match = getShowcaseEntryById(id);
    if (match) return match;
  }
  return ENTRIES.find((e) => e.featured) ?? ENTRIES[0];
}

export function showcaseToWorkItem(entry: ShowcaseEntry): WorkItem {
  return {
    id: entry.id,
    imageUrl: resolveShowcaseImageSrc(entry.id),
    fallbackImageUrl: entry.fallbackImageUrl,
    title: resolveWorkTitle(entry.id, entry.title),
    author: entry.author,
    authorId: entry.authorId,
    likes: entry.likes,
    modelId: entry.modelId,
    modelName: entry.modelName,
    category: entry.category,
    categoryKey: entry.categoryKey,
    tags: entry.tags,
    params: entry.params,
  };
}

export function getShowcaseWorks(): WorkItem[] {
  return ENTRIES.map(showcaseToWorkItem);
}

/** 堆友式参考图角标 — 部分作品展示 img2img 参考缩略图 */
export function getShowcaseRefSeed(workId: string): string | undefined {
  if (workId.length % 3 !== 0) return undefined;
  const idx = ENTRIES.findIndex((e) => e.id === workId);
  if (idx < 0) return undefined;
  const ref = ENTRIES[(idx + ENTRIES.length - 1) % ENTRIES.length];
  return ref.id === workId ? ENTRIES[(idx + 1) % ENTRIES.length]?.id : ref.id;
}

/** Cycle showcase cover paths for seeded model cards */
export function getShowcaseCoverPaths(count: number): string[] {
  const base = ENTRIES.map((e) => resolveShowcaseImageSrc(e.id));
  if (base.length === 0) return [];
  return Array.from({ length: count }, (_, i) => base[i % base.length]);
}

export function buildRemixHref(
  entry: Pick<ShowcaseEntry, "modelId" | "params"> & { id?: string; title?: string; categoryKey?: string }
): string {
  return buildSameStyleHref(entry);
}
