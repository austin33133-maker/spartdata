"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Download,
  Heart,
  Loader2,
  Pencil,
  Sparkles,
} from "lucide-react";
import type { WorkItem } from "@/lib/types";
import { ShowcaseMedia } from "@/components/platform/ShowcaseMedia";
import { CreatorAvatar } from "@/components/brand/CreatorAvatar";
import { buildCanvasEditHref, navigateSameStyle, navigateToAgent, resolveFeedDownloadUrl } from "@/lib/feed-card-actions";
import { getShowcaseEntryById } from "@/lib/showcase";
import { getSimilarWorks, getWorkNeighbors } from "@/lib/work-resolver";
import { useTranslations } from "@/lib/i18n";
import { cn, formatNumber } from "@/lib/utils";
import { StudioFeedCard, type FeedCardItem } from "@/components/studio/StudioFeedCard";
import { StudioWorkDetailCompose } from "@/components/studio/StudioWorkDetailCompose";

interface WorkAgentStudioProps {
  work: WorkItem;
}

/** d.design 式大图详情 — 中央画布 + 右侧信息 + 底部创作条 */
export function WorkAgentStudio({ work }: WorkAgentStudioProps) {
  const { t } = useTranslations();
  const router = useRouter();
  const entry = getShowcaseEntryById(work.id);
  const neighbors = useMemo(() => getWorkNeighbors(work.id), [work.id]);
  const similar = useMemo(() => getSimilarWorks(work), [work]);
  const canvasEditHref = buildCanvasEditHref(work);

  const [analysis, setAnalysis] = useState<string>("");
  const [tags, setTags] = useState<string[]>(work.tags ?? [work.category]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState<"ai" | "local" | null>(null);

  const runAnalysis = useCallback(async (workId: string) => {
    setLoading(true);
    setSource(null);

    const instantRes = await fetch("/api/studio/agent/analyze-work", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workId, instantOnly: true }),
    });
    if (instantRes.ok) {
      const instant = (await instantRes.json()) as { analysis?: string; tags?: string[] };
      if (instant.analysis) {
        setAnalysis(instant.analysis);
        if (instant.tags?.length) setTags(instant.tags);
        setSource("local");
      }
    }

    const res = await fetch("/api/studio/agent/analyze-work", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ workId }),
    });
    setLoading(false);

    if (!res.ok) return;
    const data = (await res.json()) as {
      analysis?: string;
      tags?: string[];
      source?: "ai" | "local";
    };
    if (data.analysis) setAnalysis(data.analysis);
    if (data.tags?.length) setTags(data.tags);
    if (data.source) setSource(data.source);
  }, []);

  useEffect(() => {
    void runAnalysis(work.id);
  }, [work.id, runAnalysis]);

  const downloadWork = async () => {
    const url = resolveFeedDownloadUrl(work.id, "work");
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = `${work.id}.png`;
      a.click();
      URL.revokeObjectURL(objectUrl);
    } catch {
      window.open(url, "_blank");
    }
  };

  return (
    <div className="studio-work-detail">
      <header className="studio-work-detail-header">
        <Link href="/inspiration" className="studio-work-detail-back">
          <ArrowLeft className="h-4 w-4" />
          灵感库
        </Link>
        <CreatorAvatar
          authorId={work.authorId}
          name={work.author}
          workId={work.id}
          size="sm"
          className="mx-auto hidden sm:inline-flex"
        />
        <Link href="/me/membership" className="studio-work-detail-vip">
          会员同款
        </Link>
      </header>

      <div className="studio-work-detail-body">
        <section className="studio-work-canvas">
          {neighbors.prev && (
            <button
              type="button"
              className="studio-work-canvas-nav studio-work-canvas-nav-prev"
              onClick={() => router.push(`/inspiration/${neighbors.prev!.id}`)}
              aria-label="上一张"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
          )}
          {neighbors.next && (
            <button
              type="button"
              className="studio-work-canvas-nav studio-work-canvas-nav-next"
              onClick={() => router.push(`/inspiration/${neighbors.next!.id}`)}
              aria-label="下一张"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          )}

          <div className="studio-work-canvas-tools">
            <button type="button" className="studio-work-canvas-tool" onClick={() => void downloadWork()}>
              <Download className="h-4 w-4" />
            </button>
            <Link href={canvasEditHref} className="studio-work-canvas-tool">
              <Pencil className="h-4 w-4" />
              画布编辑
            </Link>
          </div>

          <div className="studio-work-canvas-actions">
            <button
              type="button"
              className="studio-work-canvas-action studio-work-canvas-action-primary"
              onClick={() => void navigateSameStyle(router, work)}
            >
              一键同款
            </button>
            <button
              type="button"
              className="studio-work-canvas-action studio-work-canvas-action-agent"
              onClick={() => void navigateToAgent(router, work, "work")}
            >
              发送至 Agent
            </button>
          </div>

          <div
            className="studio-work-canvas-frame"
            style={{ aspectRatio: `${work.params.width}/${work.params.height}` }}
          >
            <ShowcaseMedia
              seed={work.id}
              alt={work.title}
              categoryKey={work.categoryKey}
              fill
              className="absolute inset-0"
              autoplayVideo
            />
          </div>

          <div className="studio-work-canvas-compose">
            <StudioWorkDetailCompose work={work} />
          </div>
        </section>

        <aside className="studio-work-sidebar">
          <div className="studio-work-sidebar-head">
            <CreatorAvatar authorId={work.authorId} name={work.author} workId={work.id} size="md" />
            <Link href={`/userpage/${work.authorId}`} className="studio-work-follow">
              关注
            </Link>
          </div>

          <h1 className="mt-4 text-[18px] font-semibold leading-snug text-ink">{work.title}</h1>
          <p className="mt-1 text-[12px] text-slate-400">
            {entry?.featured ? "精选 · " : ""}
            {work.modelName} · {work.params.width}×{work.params.height}
          </p>

          <div className="mt-3 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <Link
                key={tag}
                href={`/inspiration?q=${encodeURIComponent(tag)}`}
                className="studio-feed-chip"
              >
                {tag}
              </Link>
            ))}
          </div>

          <div className="mt-4 flex items-center gap-4 text-[12px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <Heart className="h-3.5 w-3.5" />
              {formatNumber(work.likes)}
            </span>
            <Link href="/me/membership" className="text-hermes hover:underline">
              开通会员 · 无限同款
            </Link>
          </div>

          <div className="mt-4 rounded-[12px] border border-[#ebebeb] bg-[#fafafa] p-3">
            <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-hermes" />
              Spart 智能体
              {loading && <Loader2 className="h-3 w-3 animate-spin text-hermes" />}
              {!loading && source === "ai" && (
                <span className="rounded-full bg-hermes-50 px-2 py-0.5 text-[10px] text-hermes">
                  已深度解读
                </span>
              )}
            </div>
            <p className="text-[13px] leading-relaxed text-slate-600">
              {analysis || "正在分析画面…"}
            </p>
            <button
              type="button"
              className="mt-3 inline-flex items-center gap-1 text-[12px] font-medium text-hermes hover:underline"
              onClick={() => void navigateToAgent(router, work, "work")}
            >
              发送至 Agent
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            className="btn-primary mt-4 w-full"
            onClick={() => void navigateSameStyle(router, work)}
          >
            {t.inspire.remix}
          </button>

          <div className="mt-6">
            <h2 className="text-[13px] font-bold text-ink">相似推荐</h2>
            <div className="studio-work-similar-grid mt-3">
              {similar.map((item) => {
                const cardItem: FeedCardItem = {
                  kind: "work",
                  id: item.id,
                  title: item.title,
                  href: `/inspiration/${item.id}`,
                  aspect: item.params.width / item.params.height,
                  categoryKey: item.categoryKey,
                  author: item.author,
                  authorId: item.authorId,
                };
                return (
                  <StudioFeedCard
                    key={item.id}
                    item={cardItem}
                    compact
                    className={cn(item.id === work.id && "ring-2 ring-hermes rounded-[14px]")}
                  />
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
