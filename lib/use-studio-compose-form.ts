"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  COMPOSE_FOCUS_EVENT,
  composeModeSubmitUrl,
  composeModeUsesMediaModel,
  composeModeUsesLlmModel,
  consumePendingComposeMode,
  consumePendingComposePrompt,
  isHomeBrowseModeActive,
  persistComposeModeForDock,
  type ComposeModeId,
} from "@/lib/compose-modes";
import type { ComposeVideoInputModeId } from "@/lib/compose-models";
import type { CanvasEntrySource } from "@/lib/canvas-entry";
import {
  agentComposePlaceholderPhrases,
  composeExamplesForMode,
  fullComposePhrase,
} from "@/lib/compose-placeholders";
import type { ComposeModelEntry } from "@/lib/compose-models";
import { DEFAULT_COMPOSE_LLM_MODEL, getChatModel } from "@/lib/chat-models";
import { useComposeSkillMentions } from "@/lib/use-compose-skill-mentions";
import { useTypewriterPlaceholder } from "@/lib/use-typewriter-placeholder";
import { useAuth } from "@/lib/auth-context";
import { useAuthModal } from "@/lib/auth-modal-context";
import { useOptionalCreationEngine } from "@/lib/creation-engine-context";
import { useStudioBrowseContext, type StudioComposeShared } from "@/lib/studio-browse-context";
import { peekComposeRef, peekComposeEndRef } from "@/lib/compose-ref";
import { useStudioModelsCatalog } from "@/lib/use-studio-models-catalog";
import { resolveChatModelId } from "@/lib/use-live-chat-models";

function useLocalComposeState(): StudioComposeShared {
  const [composeMode, setComposeMode] = useState<ComposeModeId>("agent");
  const [prompt, setPrompt] = useState("");
  const [modelIdx, setModelIdx] = useState(0);
  const [sameStyleModelId, setSameStyleModelId] = useState<string | null>(null);
  const [hasRef, setHasRef] = useState(false);
  const [refName, setRefName] = useState<string | null>(null);
  const [hasEndRef, setHasEndRef] = useState(false);
  const [endRefName, setEndRefName] = useState<string | null>(null);
  const [videoDuration, setVideoDuration] = useState("5s");
  const [aspectRatio, setAspectRatio] = useState("16:9");
  const [llmModelId, setLlmModelId] = useState(DEFAULT_COMPOSE_LLM_MODEL);
  const [videoInputMode, setVideoInputMode] = useState<ComposeVideoInputModeId>("text-image");

  return {
    composeMode,
    setComposeMode,
    prompt,
    setPrompt,
    modelIdx,
    setModelIdx,
    sameStyleModelId,
    setSameStyleModelId,
    hasRef,
    setHasRef,
    refName,
    setRefName,
    hasEndRef,
    setHasEndRef,
    endRefName,
    setEndRefName,
    videoDuration,
    setVideoDuration,
    aspectRatio,
    setAspectRatio,
    llmModelId,
    setLlmModelId,
    videoInputMode,
    setVideoInputMode,
  };
}

/** 首页 / Dock 共享创作逻辑 — @ skill、模式参数、提交路由 */
export function useStudioComposeForm({
  from,
  shared,
}: {
  from: CanvasEntrySource;
  shared?: StudioComposeShared | null;
}) {
  const router = useRouter();
  const { isLoggedIn, user } = useAuth();
  const { openAuth } = useAuthModal();
  const browseEngine = useOptionalCreationEngine();
  const browseCtx = useStudioBrowseContext();
  const local = useLocalComposeState();
  const state = shared ?? local;

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [focused, setFocused] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  const {
    composeMode,
    setComposeMode,
    prompt,
    setPrompt,
    modelIdx,
    setModelIdx,
    sameStyleModelId,
    setSameStyleModelId,
    hasRef,
    setHasRef,
    refName,
    setRefName,
    hasEndRef,
    setHasEndRef,
    endRefName,
    setEndRefName,
    videoDuration,
    aspectRatio,
    llmModelId,
    videoInputMode,
  } = state;

  const { mentionOpen, filteredSkills, handleChange, selectSkill, parseSkillFromPrompt, closeMentions } =
    useComposeSkillMentions(prompt, setPrompt);

  const placeholderMode =
    composeMode === "agent"
      ? "agent"
      : composeMode === "video"
        ? "video"
        : composeMode === "text"
          ? "text"
          : "image";

  const phrases = useMemo(() => {
    if (placeholderMode === "agent") return agentComposePlaceholderPhrases();
    return composeExamplesForMode(placeholderMode).map((ex) =>
      fullComposePhrase(ex, placeholderMode)
    );
  }, [placeholderMode]);

  const typewriter = useTypewriterPlaceholder(phrases, {
    enabled: !prompt && !focused,
    variant: placeholderMode === "agent" ? "once" : "cycle",
    typeMs: placeholderMode === "agent" ? 52 : 42,
  });

  const { catalog } = useStudioModelsCatalog();
  const { setLlmModelId } = state;

  const models: readonly ComposeModelEntry[] = useMemo(() => {
    if (composeMode === "video") return catalog.video;
    if (composeMode === "image") return catalog.image;
    return catalog.image;
  }, [composeMode, catalog.image, catalog.video]);

  const llmModels = catalog.chat;
  const model = models[modelIdx] ?? models[0] ?? null;
  const llmModel = getChatModel(llmModelId, llmModels.length ? llmModels : undefined);
  const showGhost = !prompt && !focused;

  useEffect(() => {
    if (models.length && modelIdx >= models.length) setModelIdx(0);
  }, [models.length, modelIdx, setModelIdx]);

  useEffect(() => {
    if (!sameStyleModelId || !models.length) return;
    const idx = models.findIndex((m) => m.id === sameStyleModelId);
    if (idx >= 0) setModelIdx(idx);
  }, [models, sameStyleModelId, setModelIdx]);

  useEffect(() => {
    if (llmModels.length) {
      setLlmModelId(resolveChatModelId(llmModelId, llmModels));
    }
  }, [llmModels, llmModelId, setLlmModelId]);

  useEffect(() => {
    if (peekComposeRef()) setHasRef(true);
    if (peekComposeEndRef()) setHasEndRef(true);
  }, [setHasEndRef, setHasRef]);

  const submitReady = Boolean(prompt.trim() || hasRef);

  useEffect(() => {
    const pending = consumePendingComposeMode();
    if (pending) setComposeMode(pending);
    const pendingPrompt = consumePendingComposePrompt();
    if (pendingPrompt) setPrompt(pendingPrompt);
    const onFocus = (e: Event) => {
      const mode = (e as CustomEvent<{ mode?: ComposeModeId }>).detail?.mode;
      if (mode) setComposeMode(mode);
      const promptFromStorage = consumePendingComposePrompt();
      if (promptFromStorage) setPrompt(promptFromStorage);
      window.setTimeout(() => textareaRef.current?.focus(), 120);
    };
    window.addEventListener(COMPOSE_FOCUS_EVENT, onFocus);
    return () => window.removeEventListener(COMPOSE_FOCUS_EVENT, onFocus);
  }, [setComposeMode, setPrompt]);

  const submit = useCallback(() => {
    const q = prompt.trim();
    const refReady = hasRef || !!peekComposeRef();
    const endRefReady = hasEndRef || !!peekComposeEndRef();
    if (!isLoggedIn) {
      openAuth("login");
      return;
    }
    if (!q && !(composeModeUsesMediaModel(composeMode) && refReady)) {
      setHint(composeMode === "agent" ? "输入任务后发送，将创建 Agent 画布" : "请先输入创作描述");
      window.setTimeout(() => setHint(null), 2800);
      textareaRef.current?.focus();
      return;
    }
    if (composeModeUsesMediaModel(composeMode) && !model?.id) {
      setHint("请在 New API 渠道中启用图片/视频模型");
      window.setTimeout(() => setHint(null), 2800);
      return;
    }
    persistComposeModeForDock(composeMode);
    const skill = composeMode === "agent" ? parseSkillFromPrompt(q)?.id : undefined;
    const url = composeModeSubmitUrl(composeMode, q, {
      model: composeModeUsesMediaModel(composeMode) ? model?.id : undefined,
      chatModel: composeModeUsesLlmModel(composeMode) ? llmModel.apiId : undefined,
      ref: refReady,
      skill,
      from,
      duration: composeMode === "video" ? videoDuration : undefined,
      aspect: composeModeUsesMediaModel(composeMode) ? aspectRatio : undefined,
      videoInput: composeMode === "video" ? videoInputMode : undefined,
    });
    if (!url) {
      setHint(composeMode === "agent" ? "输入任务后发送，将创建 Agent 画布" : "请先输入创作描述");
      window.setTimeout(() => setHint(null), 2800);
      textareaRef.current?.focus();
      return;
    }
    setHint(null);

    const scrollToGenerationFeed = () => {
      window.setTimeout(() => {
        browseCtx?.enterBrowseMode();
        document
          .getElementById("studio-home-generation-feed")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 120);
    };

    if (browseEngine && (q || refReady || endRefReady)) {
      if (composeMode === "text") {
        void browseEngine.submitFromComposeChat({
          prompt: q,
          chatModelId: llmModelId,
          modelApiId: llmModel.apiId,
          modelLabel: llmModel.name,
        });
        scrollToGenerationFeed();
        return;
      }
      if (composeMode === "image" || composeMode === "video") {
        const durationSec = parseInt(videoDuration.replace(/\D/g, ""), 10) || 5;
        void browseEngine.submitFromCompose({
          prompt: q,
          mode: composeMode,
          modelId: model?.id ?? sameStyleModelId ?? "",
          aspect: aspectRatio,
          duration: durationSec,
          hasRef: refReady,
          hasEndRef: endRefReady,
        });
        browseCtx?.clearSameStyle();
        scrollToGenerationFeed();
        return;
      }
    }

    router.push(url);
  }, [
    aspectRatio,
    browseCtx,
    browseEngine,
    composeMode,
    from,
    hasEndRef,
    hasRef,
    isLoggedIn,
    llmModel.apiId,
    llmModel.name,
    llmModelId,
    model?.id,
    openAuth,
    parseSkillFromPrompt,
    prompt,
    router,
    sameStyleModelId,
    videoDuration,
    videoInputMode,
  ]);

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (mentionOpen && e.key === "Escape") {
        e.preventDefault();
        closeMentions();
        return;
      }
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        submit();
      }
    },
    [closeMentions, mentionOpen, submit]
  );

  const focusTextarea = useCallback(() => {
    if (from === "home") {
      const browseActive = isHomeBrowseModeActive();
      if (browseActive) {
        document.querySelector<HTMLElement>(".studio-compose-wrap textarea")?.focus();
      } else {
        textareaRef.current?.focus();
      }
      return;
    }
    textareaRef.current?.focus();
  }, [from]);

  return {
    textareaRef,
    composeMode,
    setComposeMode: (next: ComposeModeId) => {
      setComposeMode(next);
      if (next === "image" || next === "video") setModelIdx(0);
    },
    prompt,
    handleChange,
    focused,
    setFocused,
    hasRef,
    setHasRef,
    refName,
    setRefName,
    hasEndRef,
    setHasEndRef,
    endRefName,
    setEndRefName,
    settingsOpen,
    setSettingsOpen,
    hint,
    submit,
    onKeyDown,
    mentionOpen,
    filteredSkills,
    selectSkill,
    typewriter,
    model,
    models,
    modelIdx,
    setModelIdx,
    videoDuration,
    setVideoDuration: state.setVideoDuration,
    aspectRatio,
    setAspectRatio: state.setAspectRatio,
    llmModelId,
    setLlmModelId: state.setLlmModelId,
    llmModel,
    llmModels,
    videoInputMode,
    setVideoInputMode: state.setVideoInputMode,
    showGhost,
    submitReady,
    quota: user?.quota ?? user?.credits ?? 0,
    focusTextarea,
    activeSkillId: parseSkillFromPrompt(prompt)?.id,
  };
}

export function useHomeComposeForm(from: CanvasEntrySource = "home") {
  const browse = useStudioBrowseContext();
  return useStudioComposeForm({ from, shared: browse?.compose ?? null });
}
