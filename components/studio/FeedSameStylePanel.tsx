"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowUp, ImageIcon, Pencil, Sparkles, X } from "lucide-react";
import { GenerationTaskCard } from "@/components/creation/GenerationTaskCard";
import { ComposeModelPicker } from "@/components/studio/ComposeModelPicker";
import type { WorkItem } from "@/lib/types";
import {
  isVideoWork,
  navigateSameStyle,
  navigateToAgent,
  submitSameStyleInline,
} from "@/lib/feed-card-actions";
import { isStudioBrowseEnginePath, useOptionalCreationEngine } from "@/lib/creation-engine-context";
import { useAuth } from "@/lib/auth-context";
import { useAuthModal } from "@/lib/auth-modal-context";
import { useStudioBrowseContext } from "@/lib/studio-browse-context";
import { useStudioModelsCatalog } from "@/lib/use-studio-models-catalog";
import { useTranslations } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const STYLE_CHIPS = ["海岛度假风", "清新花漾风", "复古胶片", "商业海报", "3D 卡通"];

/** d.design 式 — 卡片下方展开的一键同款创作面板 + 同位 inline 生成进度 */
export function FeedSameStylePanel({
  work,
  onClose,
}: {
  work: WorkItem;
  onClose?: () => void;
}) {
  const router = useRouter();
  const engine = useOptionalCreationEngine();
  const browse = useStudioBrowseContext();
  const { isLoggedIn } = useAuth();
  const { openAuth } = useAuthModal();
  const { t } = useTranslations();
  const { catalog } = useStudioModelsCatalog();
  const video = isVideoWork(work);

  const models = video ? catalog.video : catalog.image;
  const initialModelIdx = Math.max(
    0,
    models.findIndex((m) => m.id === work.modelId)
  );

  const [prompt, setPrompt] = useState(work.params.prompt);
  const [modelIdx, setModelIdx] = useState(initialModelIdx);
  const [activeChip, setActiveChip] = useState<string | null>(null);
  const [customThemeOpen, setCustomThemeOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);

  useEffect(() => {
    const idx = models.findIndex((m) => m.id === work.modelId);
    if (idx >= 0) setModelIdx(idx);
  }, [models, work.modelId]);

  const chips = useMemo(() => {
    const fromTags = (work.tags ?? []).slice(0, 3);
    return [...fromTags, ...STYLE_CHIPS].slice(0, 6);
  }, [work.tags]);

  useEffect(() => {
    if (activeTaskId || !engine) return;
    const pinned = [...engine.tasks]
      .filter((task) => task.sourceWorkId === work.id)
      .sort((a, b) => b.createdAt - a.createdAt)[0];
    if (pinned) setActiveTaskId(pinned.id);
  }, [activeTaskId, engine, engine?.tasks, work.id]);

  const activeTask = useMemo(
    () => engine?.tasks.find((task) => task.id === activeTaskId) ?? null,
    [engine?.tasks, activeTaskId]
  );

  const isGenerating =
    activeTask?.status === "running" || activeTask?.status === "pending";

  const selectedModel = models[modelIdx] ?? models[0];
  const modelId = selectedModel?.id ?? work.modelId;

  const applyChip = (chip: string) => {
    setActiveChip(chip);
    setCustomThemeOpen(false);
    setPrompt(`${work.params.prompt}，${chip}风格`);
  };

  const submitSameStyle = async () => {
    const q = prompt.trim();
    if (!q || busy) return;
    if (!isLoggedIn) {
      openAuth("login");
      return;
    }

    const inline =
      !!engine &&
      typeof window !== "undefined" &&
      isStudioBrowseEnginePath(window.location.pathname);

    setBusy(true);
    try {
      if (inline) {
        const taskId = await submitSameStyleInline(engine.submitFromCompose, work, {
          prompt: q,
          modelId,
        });
        if (taskId) {
          setActiveTaskId(taskId);
          browse?.enterBrowseMode();
          requestAnimationFrame(() => {
            document
              .getElementById(`feed-same-style-gen-${work.id}`)
              ?.scrollIntoView({ behavior: "smooth", block: "nearest" });
          });
        }
      } else {
        await navigateSameStyle(router, work, { prompt: q });
      }
    } finally {
      setBusy(false);
    }
  };

  const sendToAgent = () => {
    if (!isLoggedIn) {
      openAuth("login");
      return;
    }
    const q = prompt.trim() || work.params.prompt;
    void navigateToAgent(router, work, "feed", { prompt: q });
  };

  const promptLen = prompt.trim().length;

  return (
    <div className="studio-feed-same-style-panel" onClick={(e) => e.stopPropagation()}>
      <div className="studio-feed-same-style-theme-row">
        <span className="studio-feed-same-style-theme-label">{t.inspire.themeSwitch}</span>
        <button
          type="button"
          className="studio-feed-same-style-close ml-auto shrink-0"
          onClick={() => onClose?.()}
          aria-label={t.inspire.hideParams}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="studio-feed-chips mb-2.5 flex flex-wrap gap-2">
          {chips.map((chip) => (
            <button
              key={chip}
              type="button"
              className={cn("studio-feed-chip", activeChip === chip && "studio-feed-chip-active")}
              onClick={() => applyChip(chip)}
            >
              {chip}
            </button>
          ))}
          <button
            type="button"
            className={cn(
              "studio-feed-chip inline-flex items-center gap-1",
              customThemeOpen && "studio-feed-chip-active"
            )}
            onClick={() => {
              setCustomThemeOpen(true);
              setActiveChip(null);
            }}
          >
            <Pencil className="h-3 w-3" />
            {t.inspire.customTheme}
          </button>
      </div>

      <div className="studio-work-compose-card">
        <div className="px-3 pt-3">
          <textarea
            value={prompt}
            onChange={(e) => {
              setPrompt(e.target.value);
              setActiveChip(null);
            }}
            rows={4}
            className="studio-work-compose-input min-h-[88px] w-full px-0 py-0"
            placeholder={t.home.promptPlaceholder}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                void submitSameStyle();
              }
            }}
          />
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-[#f0f0f0] px-3 py-2">
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            <span className="studio-feed-same-style-mode inline-flex shrink-0 items-center gap-1">
              <ImageIcon className="h-3.5 w-3.5" />
              {video ? t.home.promptModes.video : t.home.promptModes.image}
            </span>
            {models.length > 0 ? (
              <ComposeModelPicker
                models={models}
                modelIdx={modelIdx}
                onModelIdxChange={setModelIdx}
                triggerClassName="studio-feed-same-style-model-trigger"
                menuAlign="right"
              />
            ) : (
              <span className="studio-work-compose-model truncate">{work.modelName}</span>
            )}
            <button
              type="button"
              className="studio-home-compose-agent ml-1 shrink-0"
              onClick={sendToAgent}
              title={t.inspire.sendToAgent}
            >
              <Sparkles className="h-3.5 w-3.5 text-hermes" />
              Agent
            </button>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="text-[11px] tabular-nums text-slate-400">{promptLen}</span>
            <button
              type="button"
              onClick={() => void submitSameStyle()}
              disabled={!prompt.trim() || busy || isGenerating}
              className={cn(
                "studio-send-btn",
                prompt.trim() && !busy && !isGenerating && "studio-send-btn-ready"
              )}
              aria-label={t.inspire.remix}
            >
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {activeTask && engine && (
        <div id={`feed-same-style-gen-${work.id}`} className="studio-feed-same-style-gen">
          <GenerationTaskCard
            variant="feed-inline"
            task={activeTask}
            generatingLabel={engine.t.creation.generating}
            exploreVideo={engine.t.creation.exploreVideo}
            regenerateLabel={engine.t.creation.regenerate}
            reeditLabel={engine.t.creation.reedit}
            onRegenerate={engine.handleRegenerate}
            onReedit={engine.handleReedit}
            onTaskPatch={engine.patchTask}
          />
        </div>
      )}
    </div>
  );
}
