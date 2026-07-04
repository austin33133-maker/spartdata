"use client";

import { ArrowUp, Settings2, Wand2, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { ComposeModePicker } from "./ComposeModePicker";
import { ComposeModelPicker } from "./ComposeModelPicker";
import { ComposeLlmPicker } from "./ComposeLlmPicker";
import { ComposeVideoInputPicker } from "./ComposeVideoInputPicker";
import { ComposeModeExtras } from "./ComposeModeExtras";
import { ComposeSkillMentionList } from "./ComposeSkillMentionList";
import { ComposeRefSlots } from "./ComposeRefSlots";
import { SameStyleThemeBar } from "./SameStyleThemeBar";
import { stripComposeHintPrefix } from "@/lib/compose-placeholders";
import { composeModeUsesLlmModel, composeModeUsesMediaModel } from "@/lib/compose-modes";
import { useStudioComposeForm } from "@/lib/use-studio-compose-form";
import { useGeneratorComposeForm } from "@/lib/use-generator-compose-form";
import { useStudioBrowseContext } from "@/lib/studio-browse-context";

const AGENT_PLACEHOLDER = "可以向我提问或布置创作任务，输入 @ 使用 skill";

/** d.design / Kling 式底部创作框 */
export function StudioComposeDock(props: {
  className?: string;
  homeBrowse?: boolean;
  generatorEngine?: boolean;
}) {
  if (props.generatorEngine) {
    return <GeneratorStudioComposeDock {...props} />;
  }
  return <BrowseStudioComposeDock {...props} />;
}

function BrowseStudioComposeDock({
  className,
  homeBrowse = false,
}: {
  className?: string;
  homeBrowse?: boolean;
}) {
  const browse = useStudioBrowseContext();
  const shared = homeBrowse ? browse?.compose : null;
  const form = useStudioComposeForm({
    from: homeBrowse ? "home" : "compose",
    shared,
  });
  return <StudioComposeDockView className={className} homeBrowse={homeBrowse} form={form} />;
}

function GeneratorStudioComposeDock({ className }: { className?: string }) {
  const form = useGeneratorComposeForm();
  return <StudioComposeDockView className={className} form={form} />;
}

function StudioComposeDockView({
  className,
  homeBrowse = false,
  form,
}: {
  className?: string;
  homeBrowse?: boolean;
  form: ReturnType<typeof useStudioComposeForm>;
}) {
  const browse = useStudioBrowseContext();
  const isAgent = form.composeMode === "agent";
  const minimalBrowseAgent = homeBrowse && isAgent && !browse?.sameStyle;
  const showRefSlots =
    !minimalBrowseAgent && (form.composeMode === "image" || form.composeMode === "video");
  const showTypewriter = !form.prompt && form.focused && isAgent;
  const showStaticAgentPlaceholder = !form.prompt && !form.focused && isAgent;
  const sameStyle = homeBrowse ? browse?.sameStyle : null;

  return (
    <div
      className={cn(
        "studio-compose-wrap",
        homeBrowse && "studio-compose-wrap--home-browse",
        sameStyle && "studio-compose-wrap--same-style",
        className
      )}
    >
      {sameStyle && (
        <SameStyleThemeBar
          className="studio-compose-same-style-bar pointer-events-auto mb-2 max-w-[920px]"
          chips={sameStyle.chips}
          activeChip={sameStyle.activeChip}
          onSelectChip={(chip) => browse?.applySameStyleChip(chip)}
        />
      )}
      <div className="studio-compose-card">
        <div className={cn(showRefSlots ? "flex gap-3" : "block")}>
          {showRefSlots && (
            <ComposeRefSlots
              mode={form.composeMode === "video" ? "video" : "image"}
              videoInputMode={form.videoInputMode}
              refName={form.refName}
              hasRef={form.hasRef}
              onRefChange={(has, name) => {
                form.setHasRef(has);
                form.setRefName(name);
              }}
              endRefName={form.endRefName}
              hasEndRef={form.hasEndRef}
              onEndRefChange={(has, name) => {
                form.setHasEndRef(has);
                form.setEndRefName(name);
              }}
            />
          )}

          <div className="min-w-0 flex-1">
            <div className="relative min-h-[52px] px-1 pt-1">
              {showTypewriter && (
                <p className="studio-compose-ghost" aria-hidden>
                  {form.typewriter}
                  <span className="studio-compose-caret" />
                </p>
              )}
              {showStaticAgentPlaceholder && (
                <p className="studio-compose-ghost studio-compose-ghost-static" aria-hidden>
                  {AGENT_PLACEHOLDER}
                </p>
              )}
              {!minimalBrowseAgent && form.showGhost && !isAgent && (
                <p className="studio-compose-ghost" aria-hidden>
                  {form.typewriter}
                  <span className="studio-compose-caret" />
                </p>
              )}
              <ComposeSkillMentionList
                open={form.mentionOpen && isAgent}
                skills={form.filteredSkills}
                onSelect={form.selectSkill}
              />
              <textarea
                ref={form.textareaRef}
                value={form.prompt}
                onChange={(e) => form.handleChange(e.target.value)}
                onFocus={() => form.setFocused(true)}
                onBlur={() => form.setFocused(false)}
                rows={2}
                className="studio-compose-input"
                onKeyDown={form.onKeyDown}
              />
            </div>

            <div className="studio-compose-toolbar studio-compose-toolbar-stack">
              <ComposeModePicker
                value={form.composeMode}
                onChange={form.setComposeMode}
                triggerClassName={minimalBrowseAgent ? "studio-home-compose-agent" : undefined}
                className="w-full"
              />

              <div className="flex w-full flex-wrap items-center gap-2">
                {minimalBrowseAgent ? (
                  <>
                    <button
                      type="button"
                      className="studio-home-compose-icon"
                      aria-label="Skills"
                      title="输入 @ 使用 skill"
                      onClick={() => {
                        form.handleChange(form.prompt ? `${form.prompt} @` : "@");
                        form.textareaRef.current?.focus();
                      }}
                    >
                      <Zap className="h-4 w-4" />
                    </button>
                    <div className="ml-auto flex items-center gap-2">
                      {composeModeUsesLlmModel(form.composeMode) && (
                        <ComposeLlmPicker
                          modelId={form.llmModelId}
                          onModelIdChange={form.setLlmModelId}
                          models={form.llmModels}
                          compactLabel
                          menuAlign="right"
                        />
                      )}
                      <span className="text-[11px] tabular-nums text-slate-400">{form.quota}</span>
                      <button
                        type="button"
                        onClick={form.submit}
                        className={cn("studio-send-btn", form.submitReady && "studio-send-btn-ready")}
                        aria-label="生成"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    {composeModeUsesLlmModel(form.composeMode) && (
                      <ComposeLlmPicker
                        modelId={form.llmModelId}
                        onModelIdChange={form.setLlmModelId}
                        models={form.llmModels}
                        compactLabel={isAgent}
                        menuAlign="right"
                      />
                    )}

                    {form.composeMode === "video" && (
                      <ComposeVideoInputPicker
                        value={form.videoInputMode}
                        onChange={form.setVideoInputMode}
                      />
                    )}

                    {composeModeUsesMediaModel(form.composeMode) && (
                      <ComposeModelPicker
                        models={form.models}
                        modelIdx={form.modelIdx}
                        onModelIdxChange={form.setModelIdx}
                      />
                    )}

                    <button
                      type="button"
                      className={cn("studio-chip studio-chip-icon", form.settingsOpen && "studio-chip-active")}
                      title="参数"
                      onClick={() => form.setSettingsOpen((v) => !v)}
                    >
                      <Settings2 className="h-3.5 w-3.5" />
                    </button>

                    {!isAgent && (
                      <button
                        type="button"
                        className="studio-chip"
                        onClick={() => {
                          const ex = stripComposeHintPrefix(form.typewriter);
                          if (ex) form.handleChange(ex);
                        }}
                      >
                        <Wand2 className="h-3 w-3" />
                        扩写
                      </button>
                    )}

                    <div className="ml-auto flex items-center gap-2">
                      <span className="text-[11px] tabular-nums text-slate-400">{form.quota}</span>
                      <button
                        type="button"
                        onClick={form.submit}
                        className={cn("studio-send-btn", form.submitReady && "studio-send-btn-ready")}
                        aria-label="生成"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                    </div>
                  </>
                )}
              </div>

              {!minimalBrowseAgent && (
                <ComposeModeExtras
                  mode={form.composeMode}
                  videoDuration={form.videoDuration}
                  onVideoDurationChange={form.setVideoDuration}
                  aspectRatio={form.aspectRatio}
                  onAspectRatioChange={form.setAspectRatio}
                  settingsOpen={form.settingsOpen}
                />
              )}
            </div>
          </div>
        </div>
        {form.hint && <p className="px-3 pb-2 text-[12px] text-slate-400">{form.hint}</p>}
      </div>
    </div>
  );
}
