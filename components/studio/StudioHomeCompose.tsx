"use client";



import { ArrowUp, ImageIcon, Settings2, Wand2, Zap } from "lucide-react";

import { getAgentSkill } from "@/lib/agent-skills-catalog";

import { cn } from "@/lib/utils";

import { useTranslations } from "@/lib/i18n";

import { ComposeModePicker } from "./ComposeModePicker";

import { ComposeModelPicker } from "./ComposeModelPicker";

import { ComposeLlmPicker } from "./ComposeLlmPicker";

import { ComposeVideoInputPicker } from "./ComposeVideoInputPicker";

import { ComposeModeExtras } from "./ComposeModeExtras";

import { ComposeSkillMentionList } from "./ComposeSkillMentionList";

import { ComposeRefSlots } from "./ComposeRefSlots";

import { StudioHomeAgentSkillPills } from "./StudioHomeAgentSkillPills";
import { SameStyleThemeBar } from "./SameStyleThemeBar";

import { stripComposeHintPrefix } from "@/lib/compose-placeholders";

import { composeModeUsesLlmModel, composeModeUsesMediaModel } from "@/lib/compose-modes";

import { useHomeComposeForm } from "@/lib/use-studio-compose-form";
import { useStudioBrowseContext } from "@/lib/studio-browse-context";



/** Spart 首页居中创作框 — d.design 首屏（Agent 默认、控件做减法） */

export function StudioHomeCompose() {

  const { t } = useTranslations();
  const browse = useStudioBrowseContext();
  const form = useHomeComposeForm("home");

  const isAgent = form.composeMode === "agent";

  const showRefSlots = form.composeMode === "image" || form.composeMode === "video";

  const showTypewriter = !form.prompt && form.focused && isAgent;

  const placeholder = t.agent.composePlaceholder;



  return (

    <div className="studio-home-compose">

      <div className="studio-home-compose-card studio-home-compose-card-hero">

        <div className={cn("gap-3", showRefSlots ? "flex" : "block")}>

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

              slotClassName="studio-home-ref-slot"

            />

          )}



          <div className="min-w-0 flex-1">

            <div className="relative min-h-[72px] px-1 pt-1 md:min-h-[80px]">

              {showTypewriter && (

                <p className="studio-home-compose-ghost" aria-hidden>

                  {form.typewriter}

                  <span className="studio-compose-caret" />

                </p>

              )}

              {!form.prompt && !form.focused && isAgent && (

                <p className="studio-home-compose-ghost studio-home-compose-ghost-static" aria-hidden>

                  {placeholder}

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

                className="studio-home-compose-input studio-home-compose-input-hero"

                onKeyDown={form.onKeyDown}

              />

            </div>

          </div>

        </div>



        <div className="relative z-10 mt-1 flex items-center justify-between gap-2 px-1 py-1.5">

          <div className="flex flex-wrap items-center gap-1">

            <ComposeModePicker

              value={form.composeMode}

              onChange={form.setComposeMode}

              triggerClassName="studio-home-compose-agent"

            />



            {isAgent ? (

              <button

                type="button"

                className="studio-home-compose-icon"

                aria-label={t.agent.skillsLabel}

                title={t.agent.composePlaceholder}

                onClick={() => {

                  form.handleChange(form.prompt ? `${form.prompt} @` : "@");

                  form.textareaRef.current?.focus();

                }}

              >

                <Zap className="h-4 w-4" />

              </button>

            ) : (

              <>

                {form.composeMode === "video" && (

                  <ComposeVideoInputPicker

                    value={form.videoInputMode}

                    onChange={form.setVideoInputMode}

                    triggerClassName="studio-home-compose-flag"

                  />

                )}

                {composeModeUsesMediaModel(form.composeMode) && (

                  <>

                    <ComposeModelPicker

                      models={form.models}

                      modelIdx={form.modelIdx}

                      onModelIdxChange={form.setModelIdx}

                      triggerClassName="studio-home-compose-flag"

                    />

                    <button

                      type="button"

                      className={cn("studio-home-compose-icon", form.settingsOpen && "text-hermes")}

                      onClick={() => form.setSettingsOpen((v) => !v)}

                      title="参数"

                    >

                      <Settings2 className="h-4 w-4" />

                    </button>

                  </>

                )}

                <button

                  type="button"

                  className="studio-home-compose-icon"

                  onClick={() => {

                    const ex = stripComposeHintPrefix(form.typewriter);

                    if (ex) form.handleChange(ex);

                  }}

                  title="扩写"

                >

                  <Wand2 className="h-4 w-4" />

                </button>

              </>

            )}

          </div>



          <div className="flex items-center gap-2">

            {composeModeUsesLlmModel(form.composeMode) && (

              <ComposeLlmPicker

                modelId={form.llmModelId}

                onModelIdChange={form.setLlmModelId}

                models={form.llmModels}

                triggerClassName="studio-home-compose-flag"

                compactLabel={isAgent}

                menuAlign="right"

              />

            )}

            {!isAgent && (

              <button

                type="button"

                className="studio-home-compose-icon hidden sm:inline-flex"

                aria-label="灵感图库"

                onClick={() => window.location.assign("/inspiration")}

              >

                <ImageIcon className="h-4 w-4" />

              </button>

            )}

            <button

              type="button"

              onClick={form.submit}

              className={cn("studio-send-btn", form.submitReady && "studio-send-btn-ready")}

              aria-label={t.agent.send}

            >

              <ArrowUp className="h-4 w-4" />

            </button>

          </div>

        </div>



        {!isAgent && (

          <ComposeModeExtras

            mode={form.composeMode}

            videoDuration={form.videoDuration}

            onVideoDurationChange={form.setVideoDuration}

            aspectRatio={form.aspectRatio}

            onAspectRatioChange={form.setAspectRatio}

            settingsOpen={form.settingsOpen}

          />

        )}



        {form.hint && <p className="px-4 pb-2 text-[12px] text-slate-400">{form.hint}</p>}

      </div>



      {browse?.sameStyle && !browse.browseMode && (
        <SameStyleThemeBar
          className="mt-3 w-full"
          chips={browse.sameStyle.chips}
          activeChip={browse.sameStyle.activeChip}
          onSelectChip={(chip) => browse.applySameStyleChip(chip)}
        />
      )}

      {isAgent && (

        <StudioHomeAgentSkillPills

          activeSkillId={form.activeSkillId}

          onSelect={(id) => {

            const skill = getAgentSkill(id);

            if (skill) form.selectSkill(skill);

            form.textareaRef.current?.focus();

          }}

        />

      )}

    </div>

  );

}


