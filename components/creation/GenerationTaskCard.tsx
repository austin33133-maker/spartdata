"use client";

import Link from "next/link";
import { useMemo } from "react";
import { RefreshCw, Sparkles, Pencil } from "lucide-react";
import type { GenTask } from "@/lib/creation-queue";
import { PublishToGalleryButton } from "./PublishToGalleryButton";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/lib/i18n";
import { Button } from "@/components/ui/Button";

interface GenerationTaskCardProps {
  task: GenTask;
  variant?: "default" | "feed-inline";
  generatingLabel: string;
  exploreVideo: string;
  regenerateLabel: string;
  reeditLabel: string;
  onRegenerate?: (task: GenTask) => void;
  onReedit?: (task: GenTask) => void;
  onTaskPatch?: (taskId: string, patch: Partial<GenTask>) => void;
}

export function GenerationTaskCard({
  task,
  variant = "default",
  generatingLabel,
  exploreVideo,
  regenerateLabel,
  reeditLabel,
  onRegenerate,
  onReedit,
  onTaskPatch,
}: GenerationTaskCardProps) {
  const { t } = useTranslations();
  const isRunning = task.status === "running" || task.status === "pending";
  const pct = Math.round(task.progress);
  const isChat = task.tab === "chat";
  const isDone = task.status === "done";
  const isError = task.status === "error";

  const stageAspect = useMemo(() => {
    if (isChat) return undefined;
    const part = task.ratio?.split("|")[0]?.trim() || "1:1";
    const [w, h] = part.split(":").map((n) => parseInt(n, 10));
    if (w > 0 && h > 0) return `${w} / ${h}`;
    return "1 / 1";
  }, [isChat, task.ratio]);

  const stageClass = cn(
    "generation-stage-fixed",
    isRunning && !isChat && "generation-stage-running",
    isChat && "!aspect-auto min-h-[120px]",
    !isChat && isDone && task.resultUrl && "!aspect-auto min-h-[320px]"
  );

  const inline = variant === "feed-inline";

  return (
    <article className={cn(inline ? "w-full" : "mx-auto w-full max-w-[640px]")}>
      {!inline && (
        <>
          <h2 className="text-[15px] font-medium leading-relaxed text-ink">{task.prompt}</h2>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-medium text-zinc-600">
              <Sparkles className="h-3 w-3 text-hermes" />
              {task.modelLabel}
            </span>
            <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-medium text-zinc-600">
              {task.ratio?.split("|")[0]?.trim() || task.ratio || "1:1"}
            </span>
          </div>
        </>
      )}

      {inline && (
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className="text-[13px] leading-relaxed text-ink line-clamp-3">{task.prompt}</p>
          <span className="shrink-0 text-[11px] text-slate-400">
            {task.modelLabel} · {task.ratio?.split("|")[0]?.trim() || "1:1"}
          </span>
        </div>
      )}

      <div className={cn(stageClass, inline && "mt-0")} style={stageAspect ? { aspectRatio: stageAspect } : undefined}>
        {isDone && task.resultText ? (
          <div className="generation-result-enter p-5 text-left text-[14px] leading-relaxed text-ink whitespace-pre-wrap">
            {task.resultText}
          </div>
        ) : isDone && task.resultUrl ? (
          task.tab === "video" ? (
            // eslint-disable-next-line jsx-a11y/media-has-caption
            <video
              src={task.resultUrl}
              controls
              className="generation-result-enter h-full w-full object-contain"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={task.resultUrl}
              alt={task.prompt}
              className="generation-result-enter h-full w-full object-contain"
            />
          )
        ) : isRunning ? (
          <>
            <div className="generation-running-shimmer" aria-hidden="true" />
            <div className="generation-progress-badge">
              {isChat ? "文案を作成しています…" : `${pct}% ${generatingLabel}`}
            </div>
          </>
        ) : isError ? (
          <div className="flex h-full min-h-[280px] flex-col items-center justify-center gap-3 px-6 text-center">
            <p className="text-sm font-medium text-zinc-800">{t.ui.genFailed}</p>
            <p className="text-[13px] leading-relaxed text-zinc-500">{t.ui.genFailedHint}</p>
            {task.error?.includes("余额") || task.error?.includes("残高") ? (
              <Link href="/me/topup" className="btn-primary rounded-full px-4 py-2 text-[12px]">
                pt をチャージ
              </Link>
            ) : (
              <Button
                type="button"
                variant="secondary"
                className="min-h-[36px] rounded-full px-4 py-2 text-[12px]"
                onClick={() => onRegenerate?.(task)}
              >
                {t.ui.retry}
              </Button>
            )}
          </div>
        ) : null}
      </div>

      {isDone && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <PublishToGalleryButton
            task={task}
            onPublishedChange={(published, assetId) =>
              onTaskPatch?.(task.id, { published, assetId })
            }
          />
          <button
            type="button"
            onClick={() => onReedit?.(task)}
            className="btn-secondary inline-flex min-h-[32px] items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px]"
          >
            <Pencil className="h-3.5 w-3.5" />
            {reeditLabel}
          </button>
          <button
            type="button"
            onClick={() => onRegenerate?.(task)}
            className="btn-secondary inline-flex min-h-[32px] items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            {regenerateLabel}
          </button>
        </div>
      )}

      {task.tab === "image" && isRunning && (
        <Link
          href="/ai-tool/video-generator"
          className="mt-3 inline-flex items-center gap-1 text-[12px] text-zinc-500 hover:text-hermes"
        >
          {exploreVideo} →
        </Link>
      )}
    </article>
  );
}
