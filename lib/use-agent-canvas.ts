"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  getAgentFlow,
  type AgentFlow,
  buildGeneratorUrl,
  canvasEntryUrl,
  shouldAutoAcceptAgent,
  prefilledModelAnswer,
} from "./agent-canvas-flow";
import { buildSkillVariantPrompts, getSkillRuntime } from "./agent-skill-runtime";
import { getAgentSkill, type AgentSkillEntry } from "./agent-skills-catalog";
import { createImageNode, createTextNode, DEFAULT_CANVAS_VIEWPORT, seedCanvasNodes, type CanvasNode, type CanvasViewport } from "./agent-canvas-nodes";
import { artboardSizeFromAspect, fitViewportToNode } from "./canvas-aesthetics";
import { parseCanvasEntrySource, type CanvasEntrySource } from "./canvas-entry";
import { skillMentionInText } from "./use-compose-skill-mentions";
import { upsertCanvasHistory } from "./agent-chat-history";
import { generateImage } from "./api";
import { DEFAULT_IMAGE_MODEL } from "./creation-models";
import { useAuth } from "./auth-context";

export interface StepAnswer {
  optionId: string;
  custom?: string;
}

export type GenerationSlotStatus = "pending" | "running" | "done" | "error";

export interface AgentGenerationSlot {
  id: string;
  label?: string;
  labelKey?: "variantWordmark" | "variantEmblem" | "variantIcon";
  status: GenerationSlotStatus;
  url?: string;
  error?: string;
}

export interface AgentGenerationState {
  status: "idle" | "running" | "done" | "error";
  slots: AgentGenerationSlot[];
}

export interface CanvasSession {
  id: string;
  prompt: string;
  mode: "image" | "video";
  step: number;
  answers: Record<string, StepAnswer>;
  agentAccepted: boolean;
  confirmed: boolean;
  skillId?: string;
  entryFrom?: CanvasEntrySource;
  nodes: CanvasNode[];
  viewport: CanvasViewport;
  chatOpen: boolean;
  seedWorkId?: string;
  viewFitted?: boolean;
  generation?: AgentGenerationState;
}

function normalizeSession(raw: CanvasSession): CanvasSession {
  const hasNodes = (raw.nodes ?? []).length > 0;
  return {
    ...raw,
    nodes: raw.nodes ?? [],
    viewport: raw.viewport ?? { ...DEFAULT_CANVAS_VIEWPORT },
    chatOpen: raw.chatOpen ?? !hasNodes,
    viewFitted: raw.viewFitted ?? false,
  };
}

const STORAGE_PREFIX = "spart_canvas_";

function newSessionId(): string {
  return `c${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

function loadSession(id: string): CanvasSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(`${STORAGE_PREFIX}${id}`);
    return raw ? (JSON.parse(raw) as CanvasSession) : null;
  } catch {
    return null;
  }
}

function saveSession(session: CanvasSession) {
  sessionStorage.setItem(`${STORAGE_PREFIX}${session.id}`, JSON.stringify(session));
  upsertCanvasHistory(session);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("spart:canvas-history"));
  }
}

function parseRatioSize(ratio?: string): { w: number; h: number } {
  if (!ratio) return { w: 1, h: 1 };
  const [a, b] = ratio.split(":").map(Number);
  if (!a || !b) return { w: 1, h: 1 };
  return { w: a, h: b };
}

function mergeSkillPrompt(base: string, skill: AgentSkillEntry): string {
  const trimmed = base.trim();
  const mention = skillMentionInText(skill.id);
  if (trimmed.includes(mention) || trimmed.includes(skill.prompt.slice(0, 12))) return trimmed;
  if (!trimmed) return `${mention} ${skill.prompt}`;
  return `${mention} ${trimmed}`;
}

export function useAgentCanvasSession() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const booted = useRef(false);
  const generationStarted = useRef<string | null>(null);

  const urlSessionId = searchParams.get("s");
  const urlStep = Number(searchParams.get("step") || "1");
  const urlPrompt = searchParams.get("prompt") || "";
  const urlMode = (searchParams.get("mode") === "video" ? "video" : "image") as "image" | "video";
  const urlModelId = searchParams.get("modelid");
  const urlSkillId = searchParams.get("skill");
  const urlEntryFrom = parseCanvasEntrySource(searchParams.get("from"));
  const urlWorkId = searchParams.get("work");
  const urlRef = searchParams.get("ref") === "1";

  const [session, setSession] = useState<CanvasSession | null>(null);
  const [ready, setReady] = useState(false);
  const [entryToastPhase, setEntryToastPhase] = useState<"loading" | "ready" | "hidden">("hidden");

  const flow = useMemo(
    () => getAgentFlow(session?.mode ?? urlMode, session?.skillId ?? urlSkillId ?? undefined, session?.prompt ?? urlPrompt),
    [session?.mode, session?.skillId, session?.prompt, urlMode, urlSkillId, urlPrompt]
  );

  const activeSkill = useMemo(
    () => (session?.skillId ? getAgentSkill(session.skillId) : undefined),
    [session?.skillId]
  );

  const syncUrl = useCallback(
    (s: CanvasSession, replace = true) => {
      const params = new URLSearchParams();
      params.set("s", s.id);
      params.set("step", String(s.step));
      params.set("mode", s.mode);
      if (s.prompt) params.set("prompt", s.prompt);
      if (s.skillId) params.set("skill", s.skillId);
      if (s.seedWorkId) params.set("work", s.seedWorkId);
      if (s.entryFrom) params.set("from", s.entryFrom);
      const path = `/canvas?${params.toString()}`;
      if (replace) router.replace(path, { scroll: false });
      else router.push(path);
    },
    [router]
  );

  const showEntryToast = useCallback((source?: CanvasEntrySource, quick = false) => {
    if (!source && !urlPrompt.trim()) return;
    if (quick) {
      setEntryToastPhase("ready");
      window.setTimeout(() => setEntryToastPhase("hidden"), 1800);
      return;
    }
    setEntryToastPhase("loading");
    window.setTimeout(() => setEntryToastPhase("ready"), 450);
    window.setTimeout(() => setEntryToastPhase("hidden"), 2400);
  }, [urlPrompt]);

  useEffect(() => {
    if (booted.current) {
      if (urlSessionId && session?.id === urlSessionId) {
        const step = Math.max(1, Math.min(flow.steps.length + 1, urlStep || 1));
        if (session.step !== step) {
          setSession((prev) => (prev ? { ...prev, step } : prev));
        }
      }
      return;
    }
    booted.current = true;

    try {
      let s = urlSessionId ? loadSession(urlSessionId) : null;
      if (s) s = normalizeSession(s);
      const urlSkill = urlSkillId ? getAgentSkill(urlSkillId) : undefined;
      let shouldToast = false;
      let toastQuick = false;

      if (!s) {
        const bootMode = urlSkill?.runtime?.mode ?? urlMode;
        const bootFlow = getAgentFlow(bootMode, urlSkill?.id, urlPrompt);
        let prompt = urlPrompt;
        if (urlSkill) prompt = mergeSkillPrompt(prompt, urlSkill);
        const seeded = seedCanvasNodes(urlWorkId, urlRef && !urlWorkId);
        const hasVisual = seeded.nodes.length > 0;
        const entryFrom = urlEntryFrom ?? (urlSkill ? "skill" : urlPrompt ? "compose" : undefined);
        s = normalizeSession({
          id: newSessionId(),
          prompt,
          mode: bootMode,
          step: Math.max(1, Math.min(bootFlow.steps.length + 1, urlStep || 1)),
          answers: prefilledModelAnswer(bootFlow, urlModelId, urlSkill?.id),
          agentAccepted: shouldAutoAcceptAgent(entryFrom, prompt, hasVisual),
          confirmed: false,
          skillId: urlSkill?.id,
          entryFrom,
          nodes: seeded.nodes,
          viewport: seeded.viewport,
          chatOpen: true,
          seedWorkId: urlWorkId ?? undefined,
        });
        saveSession(s);
        shouldToast = Boolean(urlEntryFrom || urlSkill || urlPrompt.trim());
        toastQuick = entryFrom === "feed" || hasVisual;
        const bootSession = s;
        requestAnimationFrame(() => syncUrl(bootSession));
      } else if (urlPrompt && urlPrompt !== s.prompt) {
        let prompt = urlPrompt;
        if (urlSkill) prompt = mergeSkillPrompt(prompt, urlSkill);
        const seeded = seedCanvasNodes(urlWorkId ?? s.seedWorkId ?? null, false);
        s = normalizeSession({
          ...s,
          prompt,
          step: 1,
          answers: prefilledModelAnswer(
            getAgentFlow(urlSkill?.runtime?.mode ?? urlMode, urlSkill?.id, prompt),
            urlModelId,
            urlSkill?.id
          ),
          agentAccepted: true,
          confirmed: false,
          skillId: urlSkill?.id ?? s.skillId,
          entryFrom: urlEntryFrom ?? s.entryFrom,
          nodes: seeded.nodes.length ? seeded.nodes : s.nodes,
          seedWorkId: urlWorkId ?? s.seedWorkId,
          chatOpen: true,
        });
        saveSession(s);
        shouldToast = Boolean(urlEntryFrom || urlSkill);
        toastQuick = true;
        const promptSession = s;
        requestAnimationFrame(() => syncUrl(promptSession));
      } else if (urlSkillId && urlSkillId !== s.skillId) {
        const skill = getAgentSkill(urlSkillId);
        if (skill) {
          s = {
            ...s,
            skillId: skill.id,
            prompt: mergeSkillPrompt(s.prompt, skill),
            entryFrom: urlEntryFrom ?? "skill",
          };
          saveSession(s);
          shouldToast = true;
          const skillSession = s;
          requestAnimationFrame(() => syncUrl(skillSession));
        }
      }

      if (!s) {
        throw new Error("canvas boot: empty session");
      }

      setSession(normalizeSession(s));
      setReady(true);
      if (shouldToast) showEntryToast(s.entryFrom, toastQuick);
    } catch (err) {
      console.error("[agent-canvas boot]", err);
      const seeded = urlWorkId ? seedCanvasNodes(urlWorkId, false) : null;
      const fallback = normalizeSession({
        id: newSessionId(),
        prompt: urlPrompt,
        mode: urlMode,
        step: 1,
        answers: {},
        agentAccepted: Boolean(urlPrompt.trim() && urlEntryFrom === "feed"),
        confirmed: false,
        nodes: seeded?.nodes ?? [],
        viewport: seeded?.viewport ?? { ...DEFAULT_CANVAS_VIEWPORT },
        chatOpen: true,
        seedWorkId: urlWorkId ?? undefined,
        entryFrom: urlEntryFrom,
      });
      saveSession(fallback);
      setSession(fallback);
      setReady(true);
    }
  }, [
    urlSessionId,
    urlPrompt,
    urlMode,
    urlStep,
    urlSkillId,
    urlEntryFrom,
    urlModelId,
    urlWorkId,
    urlRef,
    flow.steps.length,
    session?.id,
    session?.step,
    syncUrl,
    showEntryToast,
  ]);

  const patchSession = useCallback(
    (patch: Partial<CanvasSession>, sync = true) => {
      setSession((prev) => {
        if (!prev) return prev;
        const next = { ...prev, ...patch };
        saveSession(next);
        if (sync) syncUrl(next);
        return next;
      });
    },
    [syncUrl]
  );

  const acceptAgent = useCallback(() => {
    patchSession({ agentAccepted: true, step: 1 });
  }, [patchSession]);

  const setAnswer = useCallback((stepId: string, answer: StepAnswer) => {
    setSession((prev) => {
      if (!prev) return prev;
      const next = {
        ...prev,
        answers: { ...prev.answers, [stepId]: answer },
      };
      saveSession(next);
      return next;
    });
  }, []);

  const goStep = useCallback(
    (step: number) => {
      const clamped = Math.max(1, Math.min(flow.steps.length + 1, step));
      patchSession({ step: clamped });
    },
    [flow.steps.length, patchSession]
  );

  const nextStep = useCallback(() => {
    if (!session) return;
    goStep(session.step + 1);
  }, [session, goStep]);

  const prevStep = useCallback(() => {
    if (!session) return;
    goStep(session.step - 1);
  }, [session, goStep]);

  const autoDecideAll = useCallback(() => {
    if (!session) return;
    const answers: Record<string, StepAnswer> = { ...session.answers };
    for (const step of flow.steps) {
      if (!answers[step.id]) {
        const rec = step.options.find((o) => o.recommended) ?? step.options[0];
        answers[step.id] = { optionId: rec.id };
      }
    }
    patchSession({ answers, step: flow.steps.length + 1, agentAccepted: true });
  }, [session, flow.steps, patchSession]);

  const startDirectGeneration = useCallback(() => {
    if (!session || !flow.directGenerate) return;
    const variants = buildSkillVariantPrompts(session.skillId, session.prompt);
    const generation: AgentGenerationState = {
      status: "running",
      slots: variants.map((v) => ({
        id: v.id,
        label: v.label,
        labelKey: v.labelKey,
        status: "pending" as const,
      })),
    };
    patchSession({ confirmed: true, generation }, false);
  }, [session, flow.directGenerate, patchSession]);

  const confirmAndGenerate = useCallback(() => {
    if (!session) return;
    if (flow.directGenerate) {
      startDirectGeneration();
      return;
    }
    patchSession({ confirmed: true }, false);
    router.push(buildGeneratorUrl(flow, session.prompt, session.answers, session.skillId));
  }, [session, flow, router, patchSession, startDirectGeneration]);

  useEffect(() => {
    if (!session || !flow.directGenerate) return;
    if (!session.agentAccepted || session.confirmed || session.generation) return;
    const timer = window.setTimeout(() => startDirectGeneration(), 900);
    return () => window.clearTimeout(timer);
  }, [
    session?.id,
    session?.agentAccepted,
    session?.confirmed,
    session?.generation,
    flow.directGenerate,
    startDirectGeneration,
  ]);

  useEffect(() => {
    generationStarted.current = null;
  }, [session?.id]);

  useEffect(() => {
    if (!session?.generation || session.generation.status !== "running") return;
    if (generationStarted.current === session.id) return;
    generationStarted.current = session.id;

    const variants = buildSkillVariantPrompts(session.skillId, session.prompt);
    const imageModel = getSkillRuntime(session.skillId ?? "")?.defaultModel ?? DEFAULT_IMAGE_MODEL;
    let cancelled = false;

    const run = async () => {
      const slotResults = [...session.generation!.slots];
      for (let i = 0; i < variants.length; i++) {
        if (cancelled) return;
        slotResults[i] = { ...slotResults[i], status: "running" };
        setSession((prev) => {
          if (!prev?.generation) return prev;
          const next = {
            ...prev,
            generation: { ...prev.generation, slots: [...slotResults] },
          };
          saveSession(next);
          return next;
        });

        try {
          const result = await generateImage(variants[i].prompt, imageModel, user?.apiKey, {
            size: "1024x1024",
          });
          const url = result.url ?? (result.b64_json ? `data:image/png;base64,${result.b64_json}` : undefined);
          if (!url) throw new Error("No image URL");
          slotResults[i] = { ...slotResults[i], status: "done", url };
          const { w, h } = parseRatioSize(variants[i].ratio);
          const { width, height } = artboardSizeFromAspect(w, h);
          setSession((prev) => {
            if (!prev) return prev;
            const next = normalizeSession({
              ...prev,
              generation: {
                status: slotResults.every((s) => s.status === "done") ? "done" : "running",
                slots: [...slotResults],
              },
              nodes: [
                ...prev.nodes,
                createImageNode({
                  src: url,
                  width,
                  height,
                  x: -width / 2 + i * (width + 48),
                  y: -height / 2,
                  label: variants[i].id,
                }),
              ],
              chatOpen: prev.nodes.length === 0 ? false : prev.chatOpen,
            });
            saveSession(next);
            return next;
          });
        } catch (err) {
          slotResults[i] = {
            ...slotResults[i],
            status: "error",
            error: err instanceof Error ? err.message : "Generation failed",
          };
          setSession((prev) => {
            if (!prev?.generation) return prev;
            const next = {
              ...prev,
              generation: {
                status: "error" as const,
                slots: [...slotResults],
              },
            };
            saveSession(next);
            return next;
          });
        }
      }

      setSession((prev) => {
        if (!prev?.generation) return prev;
        const allDone = slotResults.every((s) => s.status === "done");
        const next = {
          ...prev,
          generation: {
            status: allDone ? ("done" as const) : ("error" as const),
            slots: [...slotResults],
          },
        };
        saveSession(next);
        return next;
      });
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [session?.id, session?.generation?.status, session?.prompt, user?.apiKey]);

  const setPrompt = useCallback(
    (prompt: string) => {
      patchSession({ prompt }, false);
    },
    [patchSession]
  );

  const setMode = useCallback(
    (mode: "image" | "video") => {
      generationStarted.current = null;
      patchSession({ mode, step: 1, answers: {}, agentAccepted: false, confirmed: false, generation: undefined });
    },
    [patchSession]
  );

  const applySkill = useCallback(
    (skill: AgentSkillEntry) => {
      const merged = mergeSkillPrompt(session?.prompt ?? "", skill);
      patchSession({
        skillId: skill.id,
        prompt: merged,
        agentAccepted: shouldAutoAcceptAgent("skill", merged, (session?.nodes.length ?? 0) > 0),
        step: 1,
        answers: {},
        confirmed: false,
        entryFrom: "skill",
        chatOpen: true,
      });
      showEntryToast("skill");
    },
    [patchSession, session?.nodes.length, session?.prompt, showEntryToast]
  );

  const restartAgentFlow = useCallback(() => {
    if (!session?.prompt.trim()) return;
    generationStarted.current = null;
    patchSession({
      agentAccepted: true,
      step: 1,
      answers: {},
      confirmed: false,
      generation: undefined,
      chatOpen: true,
    });
  }, [patchSession, session?.prompt]);

  const startWithPrompt = useCallback(
    (prompt: string, mode: "image" | "video" = "image") => {
      router.push(canvasEntryUrl(prompt, mode, { from: "compose" }));
    },
    [router]
  );

  const dismissEntryToast = useCallback(() => {
    setEntryToastPhase("hidden");
  }, []);

  const moveNode = useCallback((id: string, x: number, y: number) => {
    setSession((prev) => {
      if (!prev) return prev;
      const next = normalizeSession({
        ...prev,
        nodes: prev.nodes.map((n) => (n.id === id ? { ...n, x, y } : n)),
      });
      saveSession(next);
      return next;
    });
  }, []);

  const setViewportState = useCallback((viewport: CanvasViewport) => {
    setSession((prev) => {
      if (!prev) return prev;
      const next = { ...prev, viewport };
      saveSession(next);
      return next;
    });
  }, []);

  const setChatOpen = useCallback((chatOpen: boolean) => {
    patchSession({ chatOpen }, false);
  }, [patchSession]);

  const toggleChatOpen = useCallback(() => {
    setSession((prev) => {
      if (!prev) return prev;
      const next = { ...prev, chatOpen: !prev.chatOpen };
      saveSession(next);
      return next;
    });
  }, []);

  const addTextNode = useCallback(() => {
    setSession((prev) => {
      if (!prev) return prev;
      const next = normalizeSession({
        ...prev,
        nodes: [...prev.nodes, createTextNode("双击编辑文字")],
      });
      saveSession(next);
      return next;
    });
  }, []);

  const addImageFromFile = useCallback((file: File) => {
    const url = URL.createObjectURL(file);
    const { width, height } = artboardSizeFromAspect(4, 5);
    setSession((prev) => {
      if (!prev) return prev;
      const next = normalizeSession({
        ...prev,
        nodes: [
          ...prev.nodes,
          createImageNode({ src: url, width, height, label: file.name }),
        ],
      });
      saveSession(next);
      return next;
    });
  }, []);

  const fitCanvasToView = useCallback((viewW: number, viewH: number, force = false) => {
    setSession((prev) => {
      if (!prev || prev.nodes.length === 0) return prev;
      if (prev.viewFitted && !force) return prev;
      const node = prev.nodes[0];
      const viewport = fitViewportToNode(node.width, node.height, viewW, viewH);
      const next = { ...prev, viewport, viewFitted: true };
      saveSession(next);
      return next;
    });
  }, []);

  return {
    ready,
    session,
    flow,
    activeSkill,
    entryToastPhase,
    entrySource: session?.entryFrom,
    dismissEntryToast,
    acceptAgent,
    setAnswer,
    nextStep,
    prevStep,
    goStep,
    autoDecideAll,
    confirmAndGenerate,
    setPrompt,
    setMode,
    applySkill,
    restartAgentFlow,
    startWithPrompt,
    canvasEntryUrl,
    moveNode,
    setViewportState,
    setChatOpen,
    toggleChatOpen,
    addTextNode,
    addImageFromFile,
    fitCanvasToView,
  };
}
