"use client";

import { useCallback, useState } from "react";
import type { CanvasEntrySource } from "./canvas-entry";

export type AgentEntryToastPhase = "loading" | "ready" | "hidden";

/** 堆友式 — Feed / 导航至 Agent 画布前的 loading → ready toast */
export function useAgentEntryToast() {
  const [phase, setPhase] = useState<AgentEntryToastPhase>("hidden");

  const startEntryToast = useCallback((_source?: CanvasEntrySource) => {
    setPhase("loading");
    window.setTimeout(() => setPhase("ready"), 1400);
    window.setTimeout(() => setPhase("hidden"), 4200);
  }, []);

  const resetEntryToast = useCallback(() => {
    setPhase("hidden");
  }, []);

  return { phase, startEntryToast, resetEntryToast, visible: phase !== "hidden" };
}
