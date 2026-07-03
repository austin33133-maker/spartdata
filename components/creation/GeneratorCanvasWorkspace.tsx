"use client";

import Link from "next/link";
import { useMemo } from "react";
import { ArrowLeft, Calendar, ChevronDown, RefreshCw, Search, Wand2 } from "lucide-react";
import { GeneratorCanvasPreview } from "./GeneratorCanvasPreview";
import { PublishToGalleryButton } from "./PublishToGalleryButton";
import { useCreationEngine } from "@/lib/creation-engine-context";
import { cn } from "@/lib/utils";

/** d.design 式生成画布 — 居中预览 + 顶栏 + 底部 Studio 创作框 */
export function GeneratorCanvasWorkspace() {
  const engine = useCreationEngine();

  const activeTask = useMemo(() => {
    const running = [...engine.tasks].reverse().find(
      (t) => t.status === "running" || t.status === "pending"
    );
    if (running) return running;
    return engine.tasks[engine.tasks.length - 1] ?? null;
  }, [engine.tasks]);

  const displayPrompt = activeTask?.prompt || engine.prompt;
  const hasPreview = Boolean(activeTask);

  return (
    <div className="generator-canvas">
      <header className="generator-canvas-topbar">
        <Link href="/" className="generator-canvas-back" aria-label="返回首页">
          <ArrowLeft className="h-4 w-4" />
        </Link>

        <p className="generator-canvas-prompt-line" title={displayPrompt}>
          {displayPrompt || engine.t.creation.feedEmpty}
        </p>

        <div className="generator-canvas-topbar-actions">
          <button type="button" className="generator-canvas-filter">
            全部
            <ChevronDown className="h-3.5 w-3.5 opacity-50" />
          </button>
          <button type="button" className="generator-canvas-filter">
            <Calendar className="h-3.5 w-3.5 opacity-60" />
            日期
          </button>
          <button type="button" className="generator-canvas-icon-btn" aria-label="搜索">
            <Search className="h-4 w-4" />
          </button>
        </div>
      </header>

      <div className="generator-canvas-stage">
        {hasPreview && activeTask ? (
          <GeneratorCanvasPreview
            task={activeTask}
            generatingLabel={engine.t.creation.generating}
          />
        ) : (
          <div className="generator-canvas-empty">
            <div className="generator-canvas-empty-card" />
            <p className="mt-4 text-[13px] text-slate-400">{engine.t.creation.feedEmpty}</p>
          </div>
        )}
      </div>

      {hasPreview && activeTask && (
        <div className="generator-canvas-actions">
          <PublishToGalleryButton
            task={activeTask}
            compact
            onPublishedChange={(published, assetId) =>
              engine.patchTask(activeTask.id, { published, assetId })
            }
          />
          <Link
            href={
              activeTask.resultUrl
                ? `/generate?prompt=${encodeURIComponent(activeTask.prompt)}`
                : `/generate?prompt=${encodeURIComponent(activeTask.prompt)}`
            }
            className={cn(
              "generator-canvas-action-btn",
              !activeTask.resultUrl && "pointer-events-none opacity-40"
            )}
          >
            <Wand2 className="h-3.5 w-3.5" />
            局部编辑
          </Link>
          <button
            type="button"
            className="generator-canvas-action-btn generator-canvas-action-primary"
            onClick={() => engine.handleRegenerate(activeTask)}
            disabled={engine.loading}
          >
            <RefreshCw className={cn("h-3.5 w-3.5", engine.loading && "animate-spin")} />
            {engine.t.creation.regenerate}
          </button>
        </div>
      )}
    </div>
  );
}
