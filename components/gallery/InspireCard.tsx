"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { WorkItem } from "@/lib/types";
import { Heart, ChevronUp, Info } from "lucide-react";
import { useTranslations } from "@/lib/i18n";
import { cn, formatNumber } from "@/lib/utils";
import { USER_CHANGED_EVENT } from "@/lib/user-scoped-storage";
import { isWorkLiked, persistLike, readLikedIds } from "@/lib/inspire-likes";
import { ShowcaseMedia } from "@/components/platform/ShowcaseMedia";
import { buildRemixHref } from "@/lib/showcase";

interface InspireCardProps {
  work: WorkItem;
}

export function InspireCard({ work }: InspireCardProps) {
  const { t } = useTranslations();
  const [expanded, setExpanded] = useState(false);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    setLiked(isWorkLiked(work.id));
  }, [work.id]);

  useEffect(() => {
    const refresh = () => setLiked(readLikedIds().has(work.id));
    window.addEventListener(USER_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(USER_CHANGED_EVENT, refresh);
  }, [work.id]);

  const generateHref = buildRemixHref({ id: work.id, modelId: work.modelId, params: work.params });
  const detailHref = `/inspiration/${work.id}`;

  const toggleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const next = !liked;
    setLiked(next);
    persistLike(work.id, next);
  };

  const likeCount = work.likes + (liked ? 1 : 0);
  const authorInitial = work.author.charAt(0).toUpperCase();

  return (
    <article className="group masonry-item surface-card">
      <div
        className="relative overflow-hidden"
        style={{ aspectRatio: `${work.params.width}/${work.params.height}` }}
      >
        <Link href={detailHref} className="absolute inset-0 z-0 block">
          <ShowcaseMedia
            seed={work.id}
            alt={work.title}
            categoryKey={work.categoryKey}
            fill
            className="absolute inset-0"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/40 via-transparent to-ink/50" />
          <div className="pointer-events-none absolute left-3 top-3 rounded-full bg-black/40 px-2.5 py-1 text-[10px] font-medium text-white opacity-0 backdrop-blur-sm transition group-hover:opacity-100">
            Spart 智能体解读 →
          </div>
        </Link>

        <div className="absolute left-0 right-0 top-0 z-10 flex items-center justify-between gap-2 p-3 opacity-0 transition duration-150 group-hover:opacity-100">
          <Link
            href={`/userpage/${work.authorId}`}
            className="flex min-w-0 items-center gap-2 rounded-[var(--radius-chip)] bg-black/30 py-1 pl-1 pr-3 backdrop-blur-sm transition hover:bg-black/45"
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-hermes text-xs font-bold text-white">
              {authorInitial}
            </span>
            <span className="truncate text-xs font-medium text-white">{work.author}</span>
          </Link>
          <button
            type="button"
            onClick={toggleLike}
            className={cn(
              "flex shrink-0 items-center gap-1.5 rounded-[var(--radius-chip)] px-3 py-1.5 text-xs font-semibold backdrop-blur-sm transition duration-150",
              liked ? "bg-white text-red-500" : "bg-white/95 text-ink hover:bg-white"
            )}
          >
            <Heart className={cn("h-3.5 w-3.5", liked && "fill-current")} />
            <span className="num-tabular">{formatNumber(likeCount)}</span>
          </button>
        </div>

        <div className="absolute bottom-0 left-0 right-0 z-10 p-3">
          <div className="flex items-end gap-2">
            <Link
              href={generateHref}
              className="btn-primary flex-1 min-h-[40px] rounded-[var(--radius-button)] py-2 text-[13px]"
            >
              {t.inspire.remix}
            </Link>
            <Link
              href={detailHref}
              className="btn-ghost flex h-10 w-10 min-h-[40px] min-w-[40px] items-center justify-center rounded-full bg-black/35 p-0 text-white backdrop-blur-sm hover:bg-black/50"
              aria-label="智能体解读"
            >
              <Info className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--border)] p-3 md:hidden">
        <div className="flex items-center justify-between gap-2">
          <Link href={detailHref} className="btn-secondary flex-1 min-h-[36px] py-0 text-xs">
            智能体解读
          </Link>
          <Link href={generateHref} className="btn-primary flex-1 min-h-[36px] py-0 text-xs">
            {t.inspire.remix}
          </Link>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-[var(--border)] p-3">
          <button
            type="button"
            onClick={() => setExpanded(false)}
            className="mb-2 flex w-full items-center justify-between text-xs font-medium text-hermes"
          >
            {t.inspire.hideParams}
            <ChevronUp className="h-3.5 w-3.5" />
          </button>
          <div className="space-y-1.5 rounded-[var(--radius-surface)] bg-[var(--bg-subtle)] p-3 text-[11px] leading-relaxed text-slate-600">
            <p>
              <span className="font-semibold text-ink">{t.inspire.prompt}:</span> {work.params.prompt}
            </p>
            <p>
              <span className="font-semibold text-ink">{t.inspire.model}:</span> {work.modelName}
            </p>
            <p className="num-tabular">
              <span className="font-semibold text-ink">{t.inspire.size}:</span> {work.params.width}×
              {work.params.height} · Seed {work.params.seed}
            </p>
            <Link href={generateHref} className="btn-primary mt-2 w-full min-h-[36px] py-0 text-xs">
              {t.inspire.remix}
            </Link>
          </div>
        </div>
      )}
    </article>
  );
}
