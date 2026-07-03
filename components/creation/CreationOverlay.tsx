"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CreationDock } from "@/components/creation/CreationDock";
import { GenerationStatusPill } from "@/components/creation/GenerationStatusPill";
import { GenerationTaskCard } from "@/components/creation/GenerationTaskCard";
import { ModelPickerModal } from "@/components/creation/ModelPickerModal";
import { useChatDock } from "@/lib/use-chat-dock";
import { useCreationEngine } from "@/lib/creation-engine-context";

/** LibLib-style floating creation dock — shared across browse + generator pages. */
export function CreationOverlay({
  embedded = false,
  compact = false,
  hideDock = false,
}: {
  embedded?: boolean;
  compact?: boolean;
  /** 生成页改用 StudioComposeDock 时隐藏旧 Dock */
  hideDock?: boolean;
}) {
  const pathname = usePathname();
  const engine = useCreationEngine();
  const chat = useChatDock();

  const isGenerator =
    pathname.startsWith("/ai-tool/image-generator") ||
    pathname.startsWith("/ai-tool/video-generator");
  const isHomeBrowse = pathname === "/" || pathname === "/inspiration";

  const recentTasks = engine.tasks.slice(-2);
  const showFloatingFeed =
    !embedded && !isGenerator && !isHomeBrowse && recentTasks.length > 0;

  return (
    <>
      {showFloatingFeed && (
        <div
          className={`pointer-events-none fixed ${compact ? "bottom-[148px]" : "bottom-[248px]"} left-0 right-0 z-40 flex justify-center px-4 md:left-[var(--sidebar-width)] md:px-8`}
        >
          <div className="pointer-events-auto dock-panel w-full max-w-[820px] bg-white/95 backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-2.5">
              <span className="text-[12px] font-medium text-slate-500">{engine.t.creation.queueRunning}</span>
              <Link
                href={
                  engine.tab === "video" ||
                  (engine.tab === "text-video" && engine.mediaMode === "video")
                    ? "/ai-tool/video-generator"
                    : "/ai-tool/image-generator"
                }
                className="text-[12px] font-semibold text-hermes hover:underline"
              >
                {engine.t.creation.scrollToBottom}
              </Link>
            </div>
            <div className="max-h-[min(38vh,360px)] space-y-6 overflow-y-auto p-4">
              {recentTasks.map((task) => (
                <GenerationTaskCard
                  key={task.id}
                  task={task}
                  generatingLabel={engine.t.creation.generating}
                  exploreVideo={engine.t.creation.exploreVideo}
                  regenerateLabel={engine.t.creation.regenerate}
                  reeditLabel={engine.t.creation.reedit}
                  onRegenerate={engine.handleRegenerate}
                  onReedit={engine.handleReedit}
                  onTaskPatch={engine.patchTask}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {!hideDock && (
        <CreationDock
          tab={engine.tab}
          mediaMode={engine.mediaMode}
          onTabChange={engine.handleTabChange}
          onMediaModeChange={engine.handleMediaModeChange}
          prompt={engine.prompt}
          onPromptChange={engine.setPrompt}
          ratio={engine.ratio}
          onRatioChange={engine.setRatio}
          selectedModel={engine.selectedModel}
          loading={engine.loading}
          cost={engine.cost}
          videoMaxDuration={engine.videoMaxDuration}
          onGenerate={engine.handleGenerate}
          onOpenPicker={() => engine.setPickerOpen(true)}
          settingsOpen={engine.settingsOpen}
          onToggleSettings={() => engine.setSettingsOpen((v) => !v)}
          aspect={engine.aspect}
          quality={engine.quality}
          duration={engine.duration}
          audio={engine.audio}
          onAspect={engine.setAspect}
          onQuality={engine.setQuality}
          onDuration={engine.setDuration}
          onAudio={engine.setAudio}
          refImageUrl={engine.refImageUrl}
          onRefImageChange={engine.setRefImageUrl}
          chatModelId={chat.chatModelId}
          chatModels={chat.chatModels}
          onChatModelChange={chat.setChatModelId}
          chatMessages={chat.messages}
          chatInput={chat.chatInput}
          onChatInputChange={chat.setChatInput}
          chatLoading={chat.loading}
          chatError={chat.error}
          chatScrollRef={chat.scrollRef}
          onChatSend={() => void chat.sendChat()}
          onChatClear={chat.clearChat}
          labels={engine.dockLabels}
          tf={engine.tf}
          embedded={embedded}
          compact={compact}
        />
      )}

      <GenerationStatusPill
        active={engine.runningCount}
        total={engine.tasks.length}
        label={engine.t.creation.queueRunning}
        scrollLabel={engine.t.creation.scrollToBottom}
        onScrollToBottom={() => {
          if (isGenerator) {
            window.scrollTo({ top: 0, behavior: "smooth" });
            return;
          }
          if (isHomeBrowse) {
            document
              .getElementById("studio-home-generation-feed")
              ?.scrollIntoView({ behavior: "smooth", block: "start" });
            return;
          }
          const target =
            engine.tab === "video" ||
            (engine.tab === "text-video" && engine.mediaMode === "video")
              ? "/ai-tool/video-generator"
              : "/ai-tool/image-generator";
          window.location.href = target;
        }}
        visible={
          (engine.runningCount > 0 || engine.loading) && (isHomeBrowse || !hideDock)
        }
      />

      <ModelPickerModal
        open={engine.pickerOpen}
        onClose={() => engine.setPickerOpen(false)}
        models={engine.pickerModels}
        selectedId={engine.activeModelId}
        onSelect={(id) =>
          engine.tab === "video" ||
          (engine.tab === "text-video" && engine.mediaMode === "video")
            ? engine.setVideoModel(id)
            : engine.setImageModel(id)
        }
      />
    </>
  );
}
