"use client";

import { cn } from "@/lib/utils";
import type { GenTask } from "@/lib/creation-queue";

function aspectClass(ratio?: string): string {
  const r = ratio?.split("|")[0]?.trim() || "3:4";
  if (r === "16:9" || r === "4:3") return "generator-canvas-preview-landscape";
  if (r === "1:1") return "generator-canvas-preview-square";
  return "generator-canvas-preview-portrait";
}

export function GeneratorCanvasPreview({
  task,
  generatingLabel,
}: {
  task: GenTask;
  generatingLabel: string;
}) {
  const isRunning = task.status === "running" || task.status === "pending";
  const pct = Math.round(task.progress);
  const isVideo = task.tab === "video";
  const isChat = task.tab === "chat";

  return (
    <div className={cn("generator-canvas-preview", !isChat && aspectClass(task.ratio))}>
      {task.status === "done" && task.resultText ? (
        <div className="flex h-full min-h-[280px] flex-col justify-center p-8 text-left text-[15px] leading-relaxed text-ink whitespace-pre-wrap">
          {task.resultText}
        </div>
      ) : task.status === "done" && task.resultUrl ? (
        isVideo ? (
          // eslint-disable-next-line jsx-a11y/media-has-caption
          <video src={task.resultUrl} controls className="h-full w-full object-cover" />
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={task.resultUrl} alt={task.prompt} className="h-full w-full object-cover" />
        )
      ) : isRunning ? (
        <>
          <div className="generator-canvas-preview-shimmer" aria-hidden />
          <div className="generator-canvas-preview-gradient" aria-hidden />
        </>
      ) : task.status === "error" ? (
        <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
          <p className="text-[13px] text-rose-600">{task.error || "生成失败"}</p>
        </div>
      ) : null}

      {isRunning && (
        <span className="generator-canvas-progress-badge">
          {isChat ? "撰写中…" : `${pct}% ${generatingLabel}`}
        </span>
      )}
    </div>
  );
}
