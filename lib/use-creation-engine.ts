"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useLiveModels } from "@/lib/use-live-models";
import { chatCompletion, generateImage, generateVideo, pollVideoTask } from "@/lib/api";
import { saveAssetRecord, syncAssetHistoryFromServer } from "@/lib/asset-history";
import { useAuth } from "@/lib/auth-context";
import { useTranslations } from "@/lib/i18n";
import { goToLogin } from "@/lib/auth-return";
import { USAGE_QUOTA } from "@/lib/quota";
import { createTaskId, type GenTab, type GenTask, type MediaMode } from "@/lib/creation-queue";
import { maxVideoDuration } from "@/lib/creation-models";
import {
  scopedStorageKey,
  STORAGE_BASE,
  USER_CHANGED_EVENT,
} from "@/lib/user-scoped-storage";
import { peekComposeRef, peekComposeEndRef, storeComposeRefFromShowcaseWork, resolveComposeRef, resolveComposeEndRef } from "@/lib/compose-ref";
import { getChatModel } from "@/lib/chat-models";
import { ratioLabelToSize } from "@/lib/webui-options";

const DOCK_TAB_KEY = "spart_dock_tab";
const DOCK_MEDIA_KEY = "spart_dock_media_mode";

function normalizeDockTab(raw: GenTab | null): GenTab {
  if (raw === "chat" || raw === "video") return "text-video";
  if (
    raw === "image" ||
    raw === "text-video" ||
    raw === "digital-human" ||
    raw === "motion"
  ) {
    return raw;
  }
  return "image";
}

function mediaModeFromLegacyTab(raw: GenTab | null): MediaMode {
  if (raw === "chat") return "chat";
  return "video";
}

function readStoredDockState(fallback: GenTab): { tab: GenTab; mediaMode: MediaMode } {
  if (typeof window === "undefined") {
    return { tab: normalizeDockTab(fallback), mediaMode: "video" };
  }
  try {
    const raw = sessionStorage.getItem(DOCK_TAB_KEY) as GenTab | null;
    const storedMedia = sessionStorage.getItem(DOCK_MEDIA_KEY) as MediaMode | null;
    if (raw === "chat" || raw === "video") {
      return {
        tab: "text-video",
        mediaMode: raw === "chat" ? "chat" : "video",
      };
    }
    return {
      tab: normalizeDockTab(raw || fallback),
      mediaMode:
        storedMedia === "chat" || storedMedia === "video" ? storedMedia : "video",
    };
  } catch {
    return { tab: normalizeDockTab(fallback), mediaMode: "video" };
  }
}

function isVideoTab(tab: GenTab, mediaMode: MediaMode): boolean {
  return tab === "video" || (tab === "text-video" && mediaMode === "video");
}

function isChatTab(tab: GenTab, mediaMode: MediaMode): boolean {
  return tab === "chat" || (tab === "text-video" && mediaMode === "chat");
}

function readSearchParam(searchParams: URLSearchParams, ...keys: string[]): string | null {
  for (const key of keys) {
    const value = searchParams.get(key);
    if (value) return value;
  }
  return null;
}

function normalizeRatio(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  return trimmed.includes("|") ? trimmed : `${trimmed} | 1`;
}

function tasksKey(userId: string | null | undefined) {
  return scopedStorageKey(STORAGE_BASE.genTasks, userId);
}

function loadStoredTasks(userId: string | null | undefined): GenTask[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = sessionStorage.getItem(tasksKey(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is GenTask =>
        !!item &&
        typeof item === "object" &&
        typeof (item as GenTask).id === "string" &&
        typeof (item as GenTask).prompt === "string" &&
        typeof (item as GenTask).modelId === "string"
    ).map((item) => ({
      ...item,
      tab:
        item.tab === "video" || item.tab === "image" || item.tab === "chat"
          ? item.tab
          : "image",
      ratio: typeof item.ratio === "string" ? item.ratio : "4:3 | 1",
      modelLabel: item.modelLabel || item.modelId,
      progress:
        typeof item.progress === "number" && Number.isFinite(item.progress)
          ? Math.max(0, Math.min(100, item.progress))
          : 0,
      status:
        item.status === "running" ||
        item.status === "pending" ||
        item.status === "done" ||
        item.status === "error"
          ? item.status
          : "done",
      createdAt: typeof item.createdAt === "number" ? item.createdAt : Date.now(),
    }));
  } catch {
    return [];
  }
}

function persistTasks(tasks: GenTask[], userId: string | null | undefined) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(tasksKey(userId), JSON.stringify(tasks));
}

export type CreationEngineMode = "studio" | "embed" | "browse";

function buildGeneratorUrl(activeTab: GenTab, mediaMode: MediaMode, promptText: string, modelId: string) {
  const target =
    isVideoTab(activeTab, mediaMode) ? "/ai-tool/video-generator" : "/ai-tool/image-generator";
  const params = new URLSearchParams({
    prompt: promptText,
    modelid: modelId,
    autostart: "1",
  });
  if (isVideoTab(activeTab, mediaMode)) params.set("tab", "video");
  return `${target}?${params.toString()}`;
}

function isGeneratorPath(path: string) {
  return (
    path.startsWith("/ai-tool/image-generator") ||
    path.startsWith("/ai-tool/video-generator")
  );
}

interface UseCreationEngineOptions {
  defaultTab?: GenTab;
  syncUrl?: boolean;
  mode?: CreationEngineMode;
}

export function useCreationEngineInternal(options: UseCreationEngineOptions = {}) {
  const { defaultTab = "image", syncUrl = false, mode = "studio" } = options;
  const searchParams = useSearchParams();
  const router = useRouter();
  const { t, tf } = useTranslations();
  const { user, isLoggedIn, syncQuotaFromServer } = useAuth();
  const { imageModels, videoModels } = useLiveModels(user?.apiKey);

  const storedDock = readStoredDockState(defaultTab);
  const legacyTab = (searchParams.get("tab") as GenTab) || storedDock.tab;
  const initialTab = normalizeDockTab(legacyTab);
  const initialMediaMode =
    (searchParams.get("mode") as MediaMode | null) ||
    mediaModeFromLegacyTab(searchParams.get("tab") as GenTab | null) ||
    storedDock.mediaMode;

  const [tab, setTab] = useState<GenTab>(initialTab);
  const [mediaMode, setMediaMode] = useState<MediaMode>(initialMediaMode);
  const [prompt, setPrompt] = useState(readSearchParam(searchParams, "prompt") || "");
  const [imageModel, setImageModel] = useState(
    readSearchParam(searchParams, "modelid", "modelId", "model") || ""
  );
  const [videoModel, setVideoModel] = useState(
    readSearchParam(searchParams, "model", "videoModel", "modelid") || ""
  );
  const [ratio, setRatio] = useState("4:3 | 1");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [aspect, setAspect] = useState("16:9");
  const [quality, setQuality] = useState("720P");
  const [duration, setDuration] = useState(5);
  const [audio, setAudio] = useState(true);
  const [refImageUrl, setRefImageUrl] = useState<string | null>(null);
  const [endRefImageUrl, setEndRefImageUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const userId = user?.id ?? null;
  const [tasks, setTasks] = useState<GenTask[]>([]);
  const autostartDone = useRef(false);
  const tasksUserRef = useRef<string | null>(null);

  const reloadTasksForUser = useCallback((uid: string | null) => {
    tasksUserRef.current = uid;
    setTasks(loadStoredTasks(uid));
    autostartDone.current = false;
  }, []);

  useEffect(() => {
    reloadTasksForUser(userId);
  }, [userId, reloadTasksForUser]);

  useEffect(() => {
    const onUserChanged = () => reloadTasksForUser(user?.id ?? null);
    window.addEventListener(USER_CHANGED_EVENT, onUserChanged);
    return () => window.removeEventListener(USER_CHANGED_EVENT, onUserChanged);
  }, [reloadTasksForUser, user?.id]);

  useEffect(() => {
    persistTasks(tasks, tasksUserRef.current);
  }, [tasks]);

  useEffect(() => {
    const p = readSearchParam(searchParams, "prompt");
    if (p) setPrompt(p);
    const m = readSearchParam(searchParams, "modelid", "modelId", "model");
    if (m) setImageModel(m);
    const vm = readSearchParam(searchParams, "model", "videoModel");
    if (vm && searchParams.get("tab") === "video") setVideoModel(vm);
    const rt = normalizeRatio(readSearchParam(searchParams, "ratio", "aspect"));
    if (rt) setRatio(rt);
    const asp = readSearchParam(searchParams, "aspect");
    if (asp) {
      setAspect(asp);
      if (!rt) setRatio(`${asp} | 1`);
    }
    const tb = searchParams.get("tab") as GenTab | null;
    if (tb) {
      setTab(normalizeDockTab(tb));
      setMediaMode(
        (searchParams.get("mode") as MediaMode | null) || mediaModeFromLegacyTab(tb)
      );
    }
  }, [searchParams]);

  useEffect(() => {
    const ref = peekComposeRef();
    if (ref) setRefImageUrl(ref);
    const endRef = peekComposeEndRef();
    if (endRef) setEndRefImageUrl(endRef);

    const refFlag = searchParams.get("ref") === "1";
    const workId = searchParams.get("work")?.trim();
    if (refFlag && workId && !ref) {
      void storeComposeRefFromShowcaseWork(workId).then((ok) => {
        if (ok) {
          const loaded = peekComposeRef();
          if (loaded) setRefImageUrl(loaded);
        }
      });
    }
  }, [searchParams]);

  useEffect(() => {
    if (defaultTab === "text-video" && !searchParams.get("tab")) {
      setTab("text-video");
      setMediaMode("video");
    }
  }, [defaultTab, searchParams]);

  useEffect(() => {
    const cap = maxVideoDuration(videoModel);
    if (duration > cap) setDuration(cap);
  }, [videoModel, duration]);

  useEffect(() => {
    if (!isLoggedIn || !user?.id) return;
    void syncAssetHistoryFromServer();
  }, [isLoggedIn, user?.id]);

  useEffect(() => {
    if (imageModels.length === 0) return;
    if (!imageModels.some((m) => m.id === imageModel)) {
      setImageModel(imageModels[0].id);
    }
  }, [imageModels, imageModel]);

  useEffect(() => {
    if (videoModels.length === 0) return;
    if (!videoModels.some((m) => m.id === videoModel)) {
      setVideoModel(videoModels[0].id);
    }
  }, [videoModels, videoModel]);

  const pickerModels = isVideoTab(tab, mediaMode) ? videoModels : imageModels;
  const activeModelId = isVideoTab(tab, mediaMode) ? videoModel : imageModel;
  const selectedModel = pickerModels.find((m) => m.id === activeModelId);
  const cost = selectedModel?.cost ?? (isVideoTab(tab, mediaMode) ? USAGE_QUOTA.videoShort * 13 : 18);
  const runningCount = tasks.filter((x) => x.status === "running" || x.status === "pending").length;

  const tickProgress = useCallback((taskId: string) => {
    const interval = setInterval(() => {
      setTasks((prev) =>
        prev.map((item) =>
          item.id === taskId && item.status === "running" && item.progress < 92
            ? { ...item, progress: Math.min(92, item.progress + 4 + Math.random() * 6) }
            : item
        )
      );
    }, 700);
    return interval;
  }, []);

  const patchTask = useCallback((taskId: string, patch: Partial<GenTask>) => {
    setTasks((prev) =>
      prev.map((item) => (item.id === taskId ? { ...item, ...patch } : item))
    );
  }, []);

  const linkAssetToTask = useCallback((taskId: string, assetId: string, published = false) => {
    setTasks((prev) =>
      prev.map((item) =>
        item.id === taskId ? { ...item, assetId, published } : item
      )
    );
  }, []);

  const handleTabChange = useCallback(
    (next: GenTab) => {
      const normalized = normalizeDockTab(next);
      setTab(normalized);
      if (typeof window !== "undefined") {
        sessionStorage.setItem(DOCK_TAB_KEY, normalized);
      }
      if (!syncUrl) return;
      if (normalized === "text-video" && mediaMode === "chat") return;
      if (normalized === "digital-human") return;
      const path = isVideoTab(normalized, mediaMode)
        ? "/ai-tool/video-generator"
        : "/ai-tool/image-generator";
      router.replace(path, { scroll: false });
    },
    [router, syncUrl, mediaMode]
  );

  const handleMediaModeChange = useCallback(
    (next: MediaMode) => {
      setMediaMode(next);
      if (typeof window !== "undefined") {
        sessionStorage.setItem(DOCK_MEDIA_KEY, next);
      }
      if (!syncUrl || tab !== "text-video") return;
      if (next === "chat") return;
      router.replace("/ai-tool/video-generator", { scroll: false });
    },
    [router, syncUrl, tab]
  );

  const pollVideoUntilDone = useCallback(
    async (taskId: string, videoTaskId: string, promptText: string) => {
      for (let i = 0; i < 40; i++) {
        await new Promise((r) => setTimeout(r, 3000));
        const polled = await pollVideoTask(videoTaskId, user?.apiKey, videoModel);
        if (polled.url) {
          setTasks((prev) =>
            prev.map((item) =>
              item.id === taskId
                ? { ...item, status: "done", progress: 100, resultUrl: polled.url, videoTaskId }
                : item
            )
          );
          await saveAssetRecord({
            type: "video",
            url: polled.url,
            prompt: promptText,
            model: videoModel,
            source: "generator",
          }).then((saved) => linkAssetToTask(taskId, saved.id, false));
          await syncQuotaFromServer();
          return;
        }
        if (polled.status === "failed") {
          setTasks((prev) =>
            prev.map((item) =>
              item.id === taskId
                ? { ...item, status: "error", error: polled.error || "Video task failed" }
                : item
            )
          );
          return;
        }
        setTasks((prev) =>
          prev.map((item) =>
            item.id === taskId && item.progress < 95
              ? { ...item, progress: Math.min(95, item.progress + 2) }
              : item
          )
        );
      }
      setTasks((prev) =>
        prev.map((item) =>
          item.id === taskId
            ? { ...item, status: "error", error: "Video timeout — check Assets later" }
            : item
        )
      );
    },
    [syncQuotaFromServer, user?.apiKey, videoModel, linkAssetToTask]
  );

  const runGeneration = useCallback(
    async (opts: {
      promptText: string;
      tabOverride?: GenTab;
      modelId?: string;
      aspectOverride?: string;
      durationOverride?: number;
      refOverride?: string | null;
      endRefOverride?: string | null;
      taskId?: string;
      sourceWorkId?: string;
    }) => {
      const activeTab = normalizeDockTab(opts.tabOverride || tab);
      const promptText = opts.promptText.trim();
      const activeRef = resolveComposeRef(
        opts.refOverride !== undefined ? opts.refOverride : refImageUrl
      );
      const activeEndRef = resolveComposeEndRef(
        opts.endRefOverride !== undefined ? opts.endRefOverride : endRefImageUrl
      );
      const hasMediaRef = !!(activeRef || activeEndRef);

      if (
        activeTab === "digital-human" ||
        activeTab === "motion" ||
        isChatTab(activeTab, mediaMode)
      ) {
        if (!promptText) return;
      } else if (!promptText && !hasMediaRef) {
        return;
      }

      const finalPrompt =
        promptText ||
        (activeRef
          ? "基于参考图生成，保持主体、构图与色调一致，商业级画面质感"
          : promptText);

      const activeAspect = opts.aspectOverride || aspect;
      const activeDuration = opts.durationOverride ?? duration;
      let modelId = opts.modelId || (isVideoTab(activeTab, mediaMode) ? videoModel : imageModel);
      const pool = isVideoTab(activeTab, mediaMode) ? videoModels : imageModels;
      if (pool.length > 0 && !pool.some((m) => m.id === modelId)) {
        modelId = pool[0].id;
      }
      if (!modelId) {
        setTasks((prev) => [
          ...prev,
          {
            id: createTaskId(),
            tab: isVideoTab(activeTab, mediaMode) ? "video" : "image",
            prompt: finalPrompt,
            modelId: "",
            modelLabel: "未配置",
            ratio: isVideoTab(activeTab, mediaMode) ? `${activeAspect} | ${activeDuration}s` : ratio,
            progress: 0,
            status: "error",
            error: "请在 New API 渠道中启用图片/视频模型",
            createdAt: Date.now(),
          },
        ]);
        return;
      }
      const generatorUrl = buildGeneratorUrl(activeTab, mediaMode, finalPrompt, modelId);

      if (!isLoggedIn) {
        if (mode === "embed" && typeof window !== "undefined") {
          goToLogin(generatorUrl);
          return;
        }
        goToLogin(generatorUrl);
        return;
      }

      const onGeneratorPage =
        typeof window !== "undefined" && isGeneratorPath(window.location.pathname);
      const inlineGenerate = onGeneratorPage || mode === "browse";

      if (!inlineGenerate) {
        if (mode === "embed" && typeof window !== "undefined") {
          window.top!.location.href = generatorUrl;
        } else {
          router.push(generatorUrl);
        }
        return;
      }

      const modelMeta =
        (isVideoTab(activeTab, mediaMode) ? videoModels : imageModels).find((m) => m.id === modelId) ||
        selectedModel;

      const estimatedCost =
        modelMeta?.cost ?? (isVideoTab(activeTab, mediaMode) ? USAGE_QUOTA.videoShort * 13 : 18);
      const balance = user?.quota ?? user?.credits ?? 0;
      if (balance < estimatedCost) {
        const taskTab: GenTab = isVideoTab(activeTab, mediaMode) ? "video" : "image";
        setTasks((prev) => [
          ...prev,
          {
            id: createTaskId(),
            tab: taskTab,
            prompt: finalPrompt,
            modelId,
            modelLabel: modelMeta?.name || modelId,
            ratio: isVideoTab(activeTab, mediaMode) ? `${activeAspect} | ${activeDuration}s` : ratio,
            progress: 0,
            status: "error",
            error: "余额不足，请前往控制台充值",
            createdAt: Date.now(),
          },
        ]);
        return;
      }

      const taskTab: GenTab = isVideoTab(activeTab, mediaMode) ? "video" : "image";
      const taskRatio = isVideoTab(activeTab, mediaMode)
        ? `${activeAspect} | ${activeDuration}s`
        : opts.aspectOverride
          ? `${opts.aspectOverride} | 1`
          : ratio;

      const taskId = opts.taskId ?? createTaskId();
      const newTask: GenTask = {
        id: taskId,
        tab: taskTab,
        prompt: finalPrompt,
        modelId,
        modelLabel: modelMeta?.name || modelId,
        ratio: taskRatio,
        progress: 4,
        status: "running",
        sourceWorkId: opts.sourceWorkId,
        createdAt: Date.now(),
      };

      setTasks((prev) => [...prev, newTask]);
      setLoading(true);

      const progressTimer = tickProgress(taskId);

      try {
        if (isVideoTab(activeTab, mediaMode)) {
          const result = await generateVideo(finalPrompt, modelId, user?.apiKey, {
            aspect_ratio: activeAspect,
            duration: activeDuration,
            image_url: activeRef || undefined,
            end_image_url: activeEndRef || undefined,
          });
          if (result.url) {
            clearInterval(progressTimer);
            setTasks((prev) =>
              prev.map((item) =>
                item.id === taskId
                  ? { ...item, status: "done", progress: 100, resultUrl: result.url }
                  : item
              )
            );
            const saved = await saveAssetRecord({
              type: "video",
              url: result.url,
              prompt: finalPrompt,
              model: modelId,
              source: "generator",
            });
            linkAssetToTask(taskId, saved.id, false);
            await syncQuotaFromServer();
          } else if (result.task_id) {
            setTasks((prev) =>
              prev.map((item) =>
                item.id === taskId ? { ...item, videoTaskId: result.task_id, progress: 15 } : item
              )
            );
            clearInterval(progressTimer);
            void pollVideoUntilDone(taskId, result.task_id, finalPrompt);
          } else {
            clearInterval(progressTimer);
            setTasks((prev) =>
              prev.map((item) =>
                item.id === taskId
                  ? { ...item, status: "error", error: result.error || "Video failed" }
                  : item
              )
            );
          }
        } else {
          const imageSize = ratioLabelToSize(ratio, activeAspect);
          const result = await generateImage(finalPrompt, modelId, user?.apiKey, {
            size: imageSize,
            image_url: activeRef || undefined,
          });
          clearInterval(progressTimer);
          const resultUrl =
            result.url ||
            (result.b64_json ? `data:image/png;base64,${result.b64_json}` : undefined);
          if (resultUrl) {
            setTasks((prev) =>
              prev.map((item) =>
                item.id === taskId
                  ? { ...item, status: "done", progress: 100, resultUrl }
                  : item
              )
            );
            const saved = await saveAssetRecord({
              type: "image",
              url: resultUrl,
              prompt: finalPrompt,
              model: modelId,
              source: "generator",
            });
            linkAssetToTask(taskId, saved.id, false);
            await syncQuotaFromServer();
          } else {
            setTasks((prev) =>
              prev.map((item) =>
                item.id === taskId
                  ? {
                      ...item,
                      status: "error",
                      error: result.revised_prompt
                        ? "Image URL pending — check API model mapping"
                        : "Generation failed",
                    }
                  : item
              )
            );
          }
        }
      } catch (e) {
        clearInterval(progressTimer);
        setTasks((prev) =>
          prev.map((item) =>
            item.id === taskId
              ? {
                  ...item,
                  status: "error",
                  error: e instanceof Error ? e.message : "Generation failed",
                }
              : item
          )
        );
      } finally {
        setLoading(false);
      }
    },
    [
      tab,
      isLoggedIn,
      videoModel,
      imageModel,
      imageModels,
      videoModels,
      selectedModel,
      aspect,
      duration,
      ratio,
      user?.apiKey,
      user?.quota,
      user?.credits,
      tickProgress,
      pollVideoUntilDone,
      syncQuotaFromServer,
      router,
      mode,
      mediaMode,
      refImageUrl,
      endRefImageUrl,
      linkAssetToTask,
    ]
  );

  const submitFromCompose = useCallback(
    (opts: {
      prompt: string;
      mode: "image" | "video";
      modelId: string;
      aspect?: string;
      duration?: number;
      hasRef?: boolean;
      hasEndRef?: boolean;
      sourceWorkId?: string;
    }): string | null => {
      const refOverride = peekComposeRef();
      const endRefOverride = peekComposeEndRef();
      const taskId = createTaskId();
      setPrompt(opts.prompt);
      if (opts.mode === "video") {
        setTab("text-video");
        setMediaMode("video");
        setVideoModel(opts.modelId);
        if (opts.aspect) setAspect(opts.aspect);
        if (opts.duration) setDuration(opts.duration);
        if (refOverride) setRefImageUrl(refOverride);
        if (endRefOverride) setEndRefImageUrl(endRefOverride);
      } else {
        setTab("image");
        setImageModel(opts.modelId);
        if (opts.aspect) setRatio(`${opts.aspect} | 1`);
        if (refOverride) setRefImageUrl(refOverride);
      }
      void runGeneration({
        promptText: opts.prompt,
        tabOverride: opts.mode === "video" ? "video" : "image",
        modelId: opts.modelId,
        aspectOverride: opts.aspect,
        durationOverride: opts.duration,
        refOverride,
        endRefOverride,
        taskId,
        sourceWorkId: opts.sourceWorkId,
      });
      return taskId;
    },
    [runGeneration]
  );

  const submitFromComposeChat = useCallback(
    (opts: { prompt: string; chatModelId: string; modelApiId: string; modelLabel: string }) => {
      const promptText = opts.prompt.trim();
      if (!promptText) return;

      setPrompt(promptText);
      setTab("text-video");
      setMediaMode("chat");

      if (!isLoggedIn) {
        const params = new URLSearchParams({
          tab: "chat",
          prompt: promptText,
          chatModel: opts.modelApiId,
        });
        goToLogin(`/ai-tool/image-generator?${params.toString()}`);
        return;
      }

      const balance = user?.quota ?? user?.credits ?? 0;
      if (balance < USAGE_QUOTA.chat1k) {
        setTasks((prev) => [
          ...prev,
          {
            id: createTaskId(),
            tab: "chat",
            prompt: promptText,
            modelId: opts.chatModelId,
            modelLabel: opts.modelLabel,
            ratio: "文案",
            progress: 0,
            status: "error",
            error: "余额不足，请前往控制台充值",
            createdAt: Date.now(),
          },
        ]);
        return;
      }

      const taskId = createTaskId();
      setTasks((prev) => [
        ...prev,
        {
          id: taskId,
          tab: "chat",
          prompt: promptText,
          modelId: opts.chatModelId,
          modelLabel: opts.modelLabel,
          ratio: "文案",
          progress: 8,
          status: "running",
          createdAt: Date.now(),
        },
      ]);
      setLoading(true);

      void chatCompletion(opts.modelApiId, [{ role: "user", content: promptText }], user?.apiKey)
        .then(async (result) => {
          setTasks((prev) =>
            prev.map((item) =>
              item.id === taskId
                ? {
                    ...item,
                    status: "done",
                    progress: 100,
                    resultText: result.content || "（无回复内容）",
                  }
                : item
            )
          );
          await syncQuotaFromServer();
        })
        .catch((e) => {
          setTasks((prev) =>
            prev.map((item) =>
              item.id === taskId
                ? {
                    ...item,
                    status: "error",
                    error: e instanceof Error ? e.message : "文案生成失败",
                  }
                : item
            )
          );
        })
        .finally(() => {
          setLoading(false);
        });
    },
    [isLoggedIn, syncQuotaFromServer, user?.apiKey, user?.credits, user?.quota]
  );

  useEffect(() => {
    if (autostartDone.current) return;
    if (mode === "embed") return;

    const promptText = searchParams.get("prompt")?.trim();
    if (!promptText) return;

    const legacyTab = searchParams.get("tab") as GenTab | null;
    const isChatLanding =
      legacyTab === "chat" ||
      (legacyTab === "text-video" && searchParams.get("mode") === "chat");

    if (isChatLanding) {
      if (!isLoggedIn) {
        goToLogin(window.location.pathname + window.location.search);
        return;
      }
      autostartDone.current = true;
      const chatModelParam = searchParams.get("chatModel")?.trim() || "deepseek-v4-flash";
      const params = new URLSearchParams(searchParams.toString());
      params.delete("prompt");
      params.delete("chatModel");
      const qs = params.toString();
      router.replace(window.location.pathname + (qs ? `?${qs}` : ""), { scroll: false });
      submitFromComposeChat({
        prompt: promptText,
        chatModelId: chatModelParam,
        modelApiId: chatModelParam,
        modelLabel: chatModelParam,
      });
      return;
    }

    if (searchParams.get("autostart") !== "1") return;
    if (typeof window === "undefined" || !isGeneratorPath(window.location.pathname)) return;

    if (!isLoggedIn) {
      goToLogin(window.location.pathname + window.location.search);
      return;
    }

    autostartDone.current = true;
    const params = new URLSearchParams(searchParams.toString());
    params.delete("autostart");
    const qs = params.toString();
    router.replace(window.location.pathname + (qs ? `?${qs}` : ""), { scroll: false });

    void runGeneration({
      promptText,
      refOverride: resolveComposeRef(refImageUrl),
    }).catch(() => {
      autostartDone.current = false;
    });
  }, [searchParams, isLoggedIn, mode, router, runGeneration, submitFromComposeChat, refImageUrl]);

  const handleGenerate = useCallback(() => {
    const ref = resolveComposeRef(refImageUrl);
    const endRef = resolveComposeEndRef(endRefImageUrl);
    if (ref && ref !== refImageUrl) setRefImageUrl(ref);
    if (endRef && endRef !== endRefImageUrl) setEndRefImageUrl(endRef);
    void runGeneration({
      promptText: prompt,
      refOverride: ref,
      endRefOverride: endRef,
    });
  }, [prompt, refImageUrl, endRefImageUrl, runGeneration]);

  const handleReedit = useCallback((task: GenTask) => {
    setPrompt(task.prompt);
    if (task.tab === "video" || task.tab === "chat") {
      setTab("text-video");
      setMediaMode(task.tab === "chat" ? "chat" : "video");
    } else {
      setTab(task.tab);
    }
    if (task.tab === "video") setVideoModel(task.modelId);
    else if (task.tab !== "chat") setImageModel(task.modelId);
  }, []);

  const handleRegenerate = useCallback(
    (task: GenTask) => {
      if (task.tab === "chat") {
        const chatModel = getChatModel(task.modelId);
        submitFromComposeChat({
          prompt: task.prompt,
          chatModelId: chatModel.id,
          modelApiId: chatModel.apiId,
          modelLabel: task.modelLabel,
        });
        return;
      }
      void runGeneration({
        promptText: task.prompt,
        tabOverride: task.tab,
        modelId: task.modelId,
      });
    },
    [runGeneration, submitFromComposeChat]
  );

  const dockLabels = useMemo(
    () => ({
      ...t.creation,
      promptPlaceholder: t.home.promptPlaceholder,
    }),
    [t]
  );

  return {
    tab,
    mediaMode,
    prompt,
    setPrompt,
    imageModel,
    setImageModel,
    videoModel,
    setVideoModel,
    ratio,
    setRatio,
    pickerOpen,
    setPickerOpen,
    settingsOpen,
    setSettingsOpen,
    aspect,
    setAspect,
    quality,
    setQuality,
    duration,
    setDuration,
    audio,
    setAudio,
    refImageUrl,
    setRefImageUrl,
    endRefImageUrl,
    setEndRefImageUrl,
    loading,
    tasks,
    runningCount,
    pickerModels,
    activeModelId,
    selectedModel,
    cost,
    videoMaxDuration: maxVideoDuration(videoModel),
    handleTabChange,
    handleMediaModeChange,
    handleGenerate,
    submitFromCompose,
    submitFromComposeChat,
    handleReedit,
    handleRegenerate,
    patchTask,
    dockLabels,
    tf,
    t,
  };
}
