"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { ComposeModeId } from "@/lib/compose-modes";
import type { ComposeModelEntry, ComposeVideoInputModeId } from "@/lib/compose-models";
import { DEFAULT_COMPOSE_LLM_MODEL, getChatModel } from "@/lib/chat-models";
import {
  agentComposePlaceholderPhrases,
  composeExamplesForMode,
  fullComposePhrase,
} from "@/lib/compose-placeholders";
import { composeModeSubmitUrl } from "@/lib/compose-modes";
import { useCreationEngine } from "@/lib/creation-engine-context";
import { useComposeSkillMentions } from "@/lib/use-compose-skill-mentions";
import { useTypewriterPlaceholder } from "@/lib/use-typewriter-placeholder";
import { useAuth } from "@/lib/auth-context";
import { useAuthModal } from "@/lib/auth-modal-context";
import { useStudioModelsCatalog } from "@/lib/use-studio-models-catalog";
import { resolveChatModelId } from "@/lib/use-live-chat-models";
import { peekComposeRef, peekComposeEndRef } from "@/lib/compose-ref";

function engineTabToComposeMode(
  tab: string,
  mediaMode: "chat" | "video"
): ComposeModeId {
  if (tab === "image") return "image";
  if (tab === "digital-human") return "avatar";
  if (tab === "video" || (tab === "text-video" && mediaMode === "video")) return "video";
  if (tab === "chat" || (tab === "text-video" && mediaMode === "chat")) return "text";
  return "image";
}

function composeModeToEngineTab(mode: ComposeModeId): {
  tab: "image" | "text-video" | "digital-human";
  mediaMode: "chat" | "video";
} {
  if (mode === "video") return { tab: "text-video", mediaMode: "video" };
  if (mode === "text") return { tab: "text-video", mediaMode: "chat" };
  if (mode === "avatar") return { tab: "digital-human", mediaMode: "video" };
  return { tab: "image", mediaMode: "video" };
}

/** 生成页底部 — 与首页 Studio 创作框同 UI，直连 CreationEngine */
export function useGeneratorComposeForm() {
  const engine = useCreationEngine();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isLoggedIn, user } = useAuth();
  const { openAuth } = useAuthModal();

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [focused, setFocused] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [llmModelId, setLlmModelId] = useState(DEFAULT_COMPOSE_LLM_MODEL);
  const [videoInputMode, setVideoInputMode] =
    useState<ComposeVideoInputModeId>("text-image");
  const [hasRef, setHasRef] = useState(false);
  const [refName, setRefName] = useState<string | null>(null);
  const [hasEndRef, setHasEndRef] = useState(false);
  const [endRefName, setEndRefName] = useState<string | null>(null);
  const [agentModeActive, setAgentModeActive] = useState(false);

  const composeMode = agentModeActive
    ? "agent"
    : engineTabToComposeMode(engine.tab, engine.mediaMode);
  const prompt = engine.prompt;
  const setPrompt = engine.setPrompt;

  const { mentionOpen, filteredSkills, handleChange, selectSkill, parseSkillFromPrompt, closeMentions } =
    useComposeSkillMentions(prompt, setPrompt);

  const placeholderMode =
    composeMode === "video"
      ? "video"
      : composeMode === "text"
        ? "text"
        : composeMode === "agent"
          ? "agent"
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

  const models: readonly ComposeModelEntry[] = useMemo(() => {
    if (composeMode === "video") return catalog.video;
    if (composeMode === "image") return catalog.image;
    return catalog.image;
  }, [composeMode, catalog.image, catalog.video]);

  const llmModels = catalog.chat;
  const activeModelId =
    composeMode === "video" ? engine.videoModel : engine.imageModel;
  const modelIdx = Math.max(
    0,
    models.findIndex((m) => m.id === activeModelId)
  );
  const model = models[modelIdx] ?? models[0] ?? null;
  const llmModel = getChatModel(llmModelId, llmModels.length ? llmModels : undefined);
  const showGhost = !prompt && !focused;

  useEffect(() => {
    if (llmModels.length) {
      setLlmModelId(resolveChatModelId(llmModelId, llmModels));
    }
  }, [llmModels, llmModelId]);

  const videoDuration = useMemo(() => {
    const match = (engine.ratio || "").match(/(\d+)s/);
    return match ? `${match[1]}s` : "5s";
  }, [engine.ratio]);

  const aspectRatio =
    engine.aspect || (engine.ratio || "16:9 | 1").split("|")[0]?.trim() || "16:9";

  useEffect(() => {
    const input = searchParams.get("input");
    if (input === "text" || input === "image" || input === "text-image") {
      setVideoInputMode(input);
    }
  }, [searchParams]);

  useEffect(() => {
    if (peekComposeRef()) setHasRef(true);
    if (peekComposeEndRef()) setHasEndRef(true);
  }, []);

  const setComposeMode = useCallback(
    (next: ComposeModeId) => {
      if (next === "agent") {
        setAgentModeActive(true);
        return;
      }
      setAgentModeActive(false);
      const mapped = composeModeToEngineTab(next);
      engine.handleTabChange(mapped.tab);
      engine.handleMediaModeChange(mapped.mediaMode);
      if (next === "video" && !pathname.startsWith("/ai-tool/video-generator")) {
        router.replace("/ai-tool/video-generator", { scroll: false });
      } else if (next === "image" && !pathname.startsWith("/ai-tool/image-generator")) {
        router.replace("/ai-tool/image-generator", { scroll: false });
      }
    },
    [engine, pathname, prompt, router]
  );

  const setModelIdx = useCallback(
    (value: number | ((prev: number) => number)) => {
      const nextIdx = typeof value === "function" ? value(modelIdx) : value;
      const picked = models[nextIdx] ?? models[0];
      if (!picked) return;
      if (composeMode === "video") engine.setVideoModel(picked.id);
      else engine.setImageModel(picked.id);
    },
    [composeMode, engine, modelIdx, models]
  );

  const submit = useCallback(() => {
    const q = prompt.trim();
    if (!isLoggedIn) {
      openAuth("login");
      return;
    }
    if (composeMode === "agent") {
      if (!q) {
        setHint("输入任务后发送，将创建 Agent 画布");
        window.setTimeout(() => setHint(null), 2800);
        textareaRef.current?.focus();
        return;
      }
      const url = composeModeSubmitUrl("agent", q, {
        chatModel: llmModel.apiId,
        from: "compose",
      });
      if (!url) return;
      setHint(null);
      router.push(url);
      return;
    }
    if (composeMode === "text") {
      if (!q) {
        setHint("请先输入文案需求");
        window.setTimeout(() => setHint(null), 2800);
        textareaRef.current?.focus();
        return;
      }
      setHint(null);
      engine.submitFromComposeChat({
        prompt: q,
        chatModelId: llmModelId,
        modelApiId: llmModel.apiId,
        modelLabel: llmModel.name,
      });
      return;
    }
    if (!q && !hasRef && !peekComposeRef()) {
      setHint("请先输入创作描述");
      window.setTimeout(() => setHint(null), 2800);
      textareaRef.current?.focus();
      return;
    }
    setHint(null);
    if (composeMode === "image" || composeMode === "video") {
      const durationSec = Number.parseInt(videoDuration.replace(/\D/g, ""), 10) || 5;
      engine.submitFromCompose({
        prompt: q,
        mode: composeMode,
        modelId: model?.id ?? (composeMode === "video" ? engine.videoModel : engine.imageModel),
        aspect: aspectRatio,
        duration: durationSec,
        hasRef: hasRef || !!peekComposeRef(),
        hasEndRef: hasEndRef || !!peekComposeEndRef(),
      });
      return;
    }
    engine.handleGenerate();
  }, [
    aspectRatio,
    composeMode,
    engine,
    hasEndRef,
    hasRef,
    isLoggedIn,
    llmModel.apiId,
    llmModel.name,
    llmModelId,
    model?.id,
    openAuth,
    prompt,
    router,
    videoDuration,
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

  return {
    textareaRef,
    composeMode,
    setComposeMode,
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
    setVideoDuration: (value: string) => {
      const sec = Number.parseInt(value, 10);
      if (!Number.isNaN(sec)) engine.setDuration(sec);
    },
    aspectRatio,
    setAspectRatio: (value: string) => {
      engine.setAspect(value);
      engine.setRatio(`${value} | 1`);
    },
    llmModelId,
    setLlmModelId,
    llmModel,
    llmModels,
    videoInputMode,
    setVideoInputMode,
    showGhost,
    submitReady: Boolean(prompt.trim() || hasRef),
    quota: user?.quota ?? user?.credits ?? 0,
    focusTextarea: () => textareaRef.current?.focus(),
    activeSkillId: parseSkillFromPrompt(prompt)?.id,
  };
}
