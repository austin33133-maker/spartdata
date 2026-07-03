"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { ComposeModeId } from "./compose-modes";
import { requestComposeFocus, COMPOSE_BROWSE_MODE_KEY } from "./compose-modes";
import { DEFAULT_COMPOSE_LLM_MODEL } from "./chat-models";
import type { ComposeVideoInputModeId } from "./compose-models";
import {
  isVideoWork,
  primeSameStyleReference,
  workAspectRatio,
} from "./work-feed-actions";
import type { WorkItem } from "./types";

const BROWSE_SCROLL_THRESHOLD = 200;

export { BROWSE_SCROLL_THRESHOLD };

const STYLE_CHIPS = ["海岛度假风", "清新花漾风", "复古胶片", "商业海报", "3D 卡通"];

export type SameStyleDockState = {
  workId: string;
  basePrompt: string;
  chips: string[];
  activeChip: string | null;
};

export type StudioComposeShared = {
  composeMode: ComposeModeId;
  setComposeMode: (mode: ComposeModeId) => void;
  prompt: string;
  setPrompt: (value: string) => void;
  modelIdx: number;
  setModelIdx: (value: number | ((prev: number) => number)) => void;
  sameStyleModelId: string | null;
  setSameStyleModelId: (value: string | null) => void;
  hasRef: boolean;
  setHasRef: (value: boolean) => void;
  refName: string | null;
  setRefName: (value: string | null) => void;
  hasEndRef: boolean;
  setHasEndRef: (value: boolean) => void;
  endRefName: string | null;
  setEndRefName: (value: string | null) => void;
  videoDuration: string;
  setVideoDuration: (value: string) => void;
  aspectRatio: string;
  setAspectRatio: (value: string) => void;
  llmModelId: string;
  setLlmModelId: (value: string) => void;
  videoInputMode: ComposeVideoInputModeId;
  setVideoInputMode: (value: ComposeVideoInputModeId) => void;
};

type StudioBrowseContextValue = {
  browseMode: boolean;
  enterBrowseMode: () => void;
  compose: StudioComposeShared;
  sameStyle: SameStyleDockState | null;
  loadSameStyleFromWork: (work: WorkItem) => Promise<void>;
  applySameStyleChip: (chip: string) => void;
  clearSameStyle: () => void;
};

const StudioBrowseContext = createContext<StudioBrowseContextValue | null>(null);

function buildSameStyleChips(work: WorkItem): string[] {
  const fromTags = (work.tags ?? []).slice(0, 3);
  return [...fromTags, ...STYLE_CHIPS].slice(0, 6);
}

export function StudioBrowseProvider({ children }: { children: ReactNode }) {
  const [browseMode, setBrowseMode] = useState(false);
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
  const [sameStyle, setSameStyle] = useState<SameStyleDockState | null>(null);

  const enterBrowseMode = useCallback(() => {
    setBrowseMode(true);
    const feed = document.getElementById("studio-home-feed");
    if (feed) {
      feed.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    const root = document.querySelector(".studio-content");
    if (!root) return;
    root.scrollTo({ top: BROWSE_SCROLL_THRESHOLD + 32, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const root = document.querySelector(".studio-content");
    if (!root) return;

    const syncBrowse = (next: boolean) => {
      setBrowseMode((prev) => (prev === next ? prev : next));
    };

    const onScroll = () => {
      syncBrowse(root.scrollTop > BROWSE_SCROLL_THRESHOLD);
    };

    onScroll();
    root.addEventListener("scroll", onScroll, { passive: true });

    const sentinel = document.getElementById("studio-browse-sentinel");
    let observer: IntersectionObserver | null = null;
    if (sentinel) {
      observer = new IntersectionObserver(
        ([entry]) => {
          syncBrowse(!entry.isIntersecting);
        },
        { root, threshold: 0, rootMargin: "-72px 0px 0px 0px" }
      );
      observer.observe(sentinel);
    }

    return () => {
      root.removeEventListener("scroll", onScroll);
      observer?.disconnect();
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("studio-home-browse", browseMode);
    try {
      sessionStorage.setItem(COMPOSE_BROWSE_MODE_KEY, browseMode ? "1" : "0");
    } catch {
      /* ignore */
    }
    return () => {
      document.documentElement.classList.remove("studio-home-browse");
    };
  }, [browseMode]);

  const loadSameStyleFromWork = useCallback(async (work: WorkItem) => {
    await primeSameStyleReference(work.id);
    const video = isVideoWork(work);
    const mode: ComposeModeId = video ? "video" : "image";
    const basePrompt = work.params.prompt.trim();

    setComposeMode(mode);
    setPrompt(basePrompt);
    setSameStyleModelId(work.modelId);
    setAspectRatio(workAspectRatio(work));
    setHasRef(true);
    setRefName(work.title);
    setHasEndRef(false);
    setEndRefName(null);
    setSameStyle({
      workId: work.id,
      basePrompt,
      chips: buildSameStyleChips(work),
      activeChip: null,
    });

    setBrowseMode(true);
    requestComposeFocus(mode, basePrompt);
  }, []);

  const applySameStyleChip = useCallback((chip: string) => {
    setSameStyle((prev) => {
      if (!prev) return prev;
      return { ...prev, activeChip: chip };
    });
  }, []);

  useEffect(() => {
    if (!sameStyle?.activeChip) return;
    setPrompt(`${sameStyle.basePrompt}，${sameStyle.activeChip}风格`);
  }, [sameStyle?.activeChip, sameStyle?.basePrompt]);

  const clearSameStyle = useCallback(() => {
    setSameStyle(null);
    setSameStyleModelId(null);
  }, []);

  const compose = useMemo<StudioComposeShared>(
    () => ({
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
    }),
    [
      aspectRatio,
      composeMode,
      endRefName,
      hasEndRef,
      hasRef,
      llmModelId,
      modelIdx,
      prompt,
      refName,
      sameStyleModelId,
      videoDuration,
      videoInputMode,
    ]
  );

  const value = useMemo(
    () => ({
      browseMode,
      enterBrowseMode,
      compose,
      sameStyle,
      loadSameStyleFromWork,
      applySameStyleChip,
      clearSameStyle,
    }),
    [
      applySameStyleChip,
      browseMode,
      clearSameStyle,
      compose,
      enterBrowseMode,
      loadSameStyleFromWork,
      sameStyle,
    ]
  );

  return (
    <StudioBrowseContext.Provider value={value}>{children}</StudioBrowseContext.Provider>
  );
}

export function useStudioBrowseContext() {
  return useContext(StudioBrowseContext);
}
