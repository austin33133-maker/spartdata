"use client";

import Link from "next/link";
import { ArrowUp, ChevronDown, Dices, ImagePlus, Settings2, UserCircle, Zap } from "lucide-react";
import type { GenTab, MediaMode } from "@/lib/creation-queue";
import type { PickerModel } from "@/lib/creation-models";
import type { ChatBubble } from "@/lib/use-chat-dock";
import type { ChatModelOption } from "@/lib/chat-models";
import { VideoSettingsPopover } from "./VideoSettingsPopover";
import { ChatWaterfallPanel } from "./ChatWaterfallPanel";
import { cn } from "@/lib/utils";

/** Dock UI phase — used by dock-phase-context on browse pages. */
export type DockPhase = "mini" | "focus" | "expanded";

/** 创作坞 3 Tab — 图片 / 文字·视频 / 数字人 */
const DOCK_TABS = [
  { id: "image" as const, labelKey: "imageTitle" as const },
  { id: "text-video" as const, labelKey: "textVideoTitle" as const },
  { id: "digital-human" as const, labelKey: "avatarTitle" as const },
] as const;

interface CreationDockProps {
  tab: GenTab;
  mediaMode: MediaMode;
  onTabChange: (tab: GenTab) => void;
  onMediaModeChange: (mode: MediaMode) => void;
  prompt: string;
  onPromptChange: (v: string) => void;
  ratio: string;
  onRatioChange: (v: string) => void;
  selectedModel?: PickerModel;
  loading: boolean;
  cost: number;
  videoMaxDuration: number;
  onGenerate: () => void;
  onOpenPicker: () => void;
  settingsOpen: boolean;
  onToggleSettings: () => void;
  aspect: string;
  quality: string;
  duration: number;
  audio: boolean;
  onAspect: (v: string) => void;
  onQuality: (v: string) => void;
  onDuration: (v: number) => void;
  onAudio: (v: boolean) => void;
  refImageUrl?: string | null;
  onRefImageChange?: (url: string | null) => void;
  chatModelId: string;
  chatModels: ChatModelOption[];
  onChatModelChange: (id: string) => void;
  chatMessages: ChatBubble[];
  chatInput: string;
  onChatInputChange: (v: string) => void;
  chatLoading: boolean;
  chatError: string | null;
  chatScrollRef: React.RefObject<HTMLDivElement>;
  onChatSend: () => void;
  onChatClear: () => void;
  labels: {
    imageTitle: string;
    textVideoTitle: string;
    videoTitle: string;
    chatTitle: string;
    mediaModeChat: string;
    mediaModeVideo: string;
    avatarTitle: string;
    motionTitle: string;
    styleModel: string;
    uploadImage: string;
    uploadVideo: string;
    uploadAudio: string;
    speaking: string;
    actionDesc: string;
    role: string;
    voice: string;
    character: string;
    action: string;
    comingSoon: string;
    generating: string;
    costPt: string;
    on: string;
    off: string;
    promptPlaceholder: string;
    chatModelsLabel: string;
    chatPlaceholder: string;
    chatEmpty: string;
    chatSend: string;
    chatClear: string;
    avatarDesc: string;
    avatarOpenStudio: string;
  };
  tf: (s: string, vars?: Record<string, string>) => string;
  embedded?: boolean;
  compact?: boolean;
}

export function CreationDock({
  tab,
  mediaMode,
  onTabChange,
  onMediaModeChange,
  prompt,
  onPromptChange,
  ratio,
  onRatioChange,
  selectedModel,
  loading,
  cost,
  videoMaxDuration,
  onGenerate,
  onOpenPicker,
  settingsOpen,
  onToggleSettings,
  aspect,
  quality,
  duration,
  audio,
  onAspect,
  onQuality,
  onDuration,
  onAudio,
  refImageUrl,
  onRefImageChange,
  chatModelId,
  chatModels,
  onChatModelChange,
  chatMessages,
  chatInput,
  onChatInputChange,
  chatLoading,
  chatError,
  chatScrollRef,
  onChatSend,
  onChatClear,
  labels,
  tf,
  embedded = false,
  compact = false,
}: CreationDockProps) {
  const tabLabel = (id: GenTab) => {
    if (id === "text-video") return labels.textVideoTitle;
    if (id === "video") return labels.videoTitle;
    if (id === "chat") return labels.chatTitle;
    if (id === "digital-human") return labels.avatarTitle;
    if (id === "motion") return labels.motionTitle;
    return labels.imageTitle;
  };

  const isTextVideoTab = tab === "text-video" || tab === "chat" || tab === "video";
  const showChat = tab === "chat" || (tab === "text-video" && mediaMode === "chat");
  const showVideo = tab === "video" || (tab === "text-video" && mediaMode === "video");

  return (
    <div
      className={cn(
        "pointer-events-none fixed bottom-0 right-0 z-50 flex justify-center px-8",
        compact ? "pb-3" : "pb-6",
        embedded ? "left-0" : "left-0 lg:left-[var(--sidebar-width)]"
      )}
    >
      <div className="pointer-events-auto w-full max-w-[820px]">
        <div className={cn("flex justify-center gap-4 overflow-x-auto", compact ? "mb-2 sm:gap-6" : "mb-3 sm:gap-8")}>
          {DOCK_TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={cn(
                "relative shrink-0 pb-2 text-[13px] font-medium transition sm:text-[14px]",
                tab === item.id || (item.id === "text-video" && isTextVideoTab)
                  ? "text-hermes"
                  : "text-slate-500 hover:text-ink"
              )}
            >
              {tabLabel(item.id)}
              {(tab === item.id || (item.id === "text-video" && isTextVideoTab)) && (
                <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-hermes" />
              )}
            </button>
          ))}
        </div>

        <div className={cn("dock-panel", compact && "rounded-[var(--radius-surface)]")}>
          <div className={compact ? "p-3 sm:p-4" : "p-4 sm:p-5"}>
            {isTextVideoTab && (
              <div className="mb-3 flex w-fit gap-1 rounded-[var(--radius-chip)] bg-[var(--bg-subtle)] p-1">
                <button
                  type="button"
                  onClick={() => onMediaModeChange("chat")}
                  className={cn(
                    "rounded-[var(--radius-chip)] px-3 py-1 text-[11px] font-medium transition duration-150",
                    showChat ? "bg-hermes text-white" : "text-slate-600 hover:text-ink"
                  )}
                >
                  {labels.mediaModeChat}
                </button>
                <button
                  type="button"
                  onClick={() => onMediaModeChange("video")}
                  className={cn(
                    "rounded-[var(--radius-chip)] px-3 py-1 text-[11px] font-medium transition duration-150",
                    showVideo ? "bg-hermes text-white" : "text-slate-600 hover:text-ink"
                  )}
                >
                  {labels.mediaModeVideo}
                </button>
              </div>
            )}

            {showChat && (
              <ChatWaterfallPanel
                compact={compact}
                chatModels={chatModels}
                chatModelId={chatModelId}
                onChatModelChange={onChatModelChange}
                messages={chatMessages}
                chatInput={chatInput}
                onChatInputChange={onChatInputChange}
                loading={chatLoading}
                error={chatError}
                scrollRef={chatScrollRef}
                onSend={onChatSend}
                onClear={onChatClear}
                labels={{
                  chatModelsLabel: labels.chatModelsLabel,
                  chatPlaceholder: labels.chatPlaceholder,
                  chatEmpty: labels.chatEmpty,
                  chatSend: labels.chatSend,
                  chatClear: labels.chatClear,
                  generating: labels.generating,
                }}
              />
            )}

            {tab === "digital-human" && (
              <div className="space-y-4 py-1">
                <p className="text-center text-[13px] leading-relaxed text-slate-500">{labels.avatarDesc}</p>
                <div className="flex gap-2">
                  <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border)] py-6 text-xs text-slate-500">
                    <UserCircle className="h-6 w-6 text-slate-300" />
                    {labels.role}
                  </div>
                  <div className="flex flex-1 flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border)] py-6 text-xs text-slate-500">
                    <ImagePlus className="h-5 w-5 text-slate-300" />
                    {labels.voice}
                  </div>
                </div>
                <textarea
                  placeholder={labels.speaking}
                  rows={2}
                  readOnly
                  className="w-full resize-none rounded-xl border border-[var(--border)] bg-[var(--bg-subtle)] px-3 py-2 text-sm text-slate-400 outline-none"
                />
                <Link
                  href="/ai-tool/video-generator?tab=digital-human"
                  className="btn-primary w-full min-h-[44px] rounded-[var(--radius-chip)] text-[13px]"
                >
                  <Zap className="h-4 w-4" />
                  {labels.avatarOpenStudio}
                </Link>
              </div>
            )}

            {(tab === "image" || showVideo) && (
              <>
                <textarea
                  value={prompt}
                  onChange={(e) => onPromptChange(e.target.value)}
                  placeholder={labels.promptPlaceholder}
                  rows={compact ? 1 : showVideo ? 3 : 2}
                  className={cn(
                    "w-full resize-none bg-transparent leading-relaxed text-ink outline-none placeholder:text-slate-400",
                    compact ? "text-[14px]" : "text-[15px]"
                  )}
                />

                {showVideo && !compact && (
                  <div className="mt-2 flex gap-2">
                    <label className="flex flex-1 cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed border-[var(--border)] py-3 text-[10px] text-slate-500 hover:border-hermes/30">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file || !onRefImageChange) return;
                          const reader = new FileReader();
                          reader.onload = () => onRefImageChange(String(reader.result));
                          reader.readAsDataURL(file);
                        }}
                      />
                      {refImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={refImageUrl} alt="" className="h-10 w-10 rounded-lg object-cover" />
                      ) : (
                        <ImagePlus className="h-3.5 w-3.5" />
                      )}
                      {labels.uploadImage}
                    </label>
                    {[labels.uploadVideo, labels.uploadAudio].map((label) => (
                      <button
                        key={label}
                        type="button"
                        className="flex flex-1 flex-col items-center gap-1 rounded-xl border border-dashed border-[var(--border)] py-3 text-[10px] text-slate-500 opacity-60"
                        title={labels.comingSoon}
                      >
                        <ImagePlus className="h-3.5 w-3.5" />
                        {label}
                      </button>
                    ))}
                  </div>
                )}

                <div className="relative mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--border)] pt-3">
                  <button
                    type="button"
                    onClick={onOpenPicker}
                    className="flex max-w-[220px] items-center gap-1.5 truncate rounded-[var(--radius-chip)] bg-[var(--hermes-muted)] px-3 py-1.5 text-[11px] font-semibold text-hermes transition duration-150 hover:bg-hermes-100"
                  >
                    <span className="truncate">
                      {tab === "image" ? labels.styleModel : selectedModel?.name || labels.styleModel}
                    </span>
                    <ChevronDown className="h-3 w-3 shrink-0 opacity-80" />
                  </button>

                  {tab === "image" && !compact && (
                    <>
                      <button
                        type="button"
                        className="btn-secondary min-h-[32px] px-3 py-1.5 text-[11px]"
                      >
                        + {labels.uploadImage}
                      </button>
                      <select
                        value={ratio}
                        onChange={(e) => onRatioChange(e.target.value)}
                        className="rounded-[var(--radius-chip)] border border-[var(--border)] bg-white px-3 py-1.5 text-[11px] outline-none transition duration-150 focus:border-hermes/40"
                      >
                        <option>4:3 | 1</option>
                        <option>1:1 | 1</option>
                        <option>9:16 | 1</option>
                        <option>16:9 | 1</option>
                      </select>
                      <button type="button" className="rounded-full p-1.5 text-slate-400 hover:bg-[var(--bg-subtle)]">
                        <Dices className="h-4 w-4" />
                      </button>
                    </>
                  )}

                  {showVideo && (
                    <div className="relative">
                      <button
                        type="button"
                        onClick={onToggleSettings}
                        className="btn-secondary min-h-[32px] gap-1 px-3 py-1.5 text-[11px]"
                      >
                        {aspect} | {quality} | {duration}s | {audio ? labels.on : labels.off}
                        <Settings2 className="ml-0.5 h-3 w-3" />
                      </button>
                      <VideoSettingsPopover
                        open={settingsOpen}
                        aspect={aspect}
                        quality={quality}
                        duration={duration}
                        maxDuration={videoMaxDuration}
                        audio={audio}
                        onAspect={onAspect}
                        onQuality={onQuality}
                        onDuration={onDuration}
                        onAudio={onAudio}
                      />
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={loading || !prompt.trim()}
                    onClick={onGenerate}
                    className="btn-primary ml-auto min-h-[36px] gap-1.5 rounded-[var(--radius-chip)] px-4 py-2 text-[12px]"
                  >
                    <Zap className="h-3.5 w-3.5 text-white" />
                    {loading ? labels.generating : tf(labels.costPt, { cost: String(cost) })}
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
