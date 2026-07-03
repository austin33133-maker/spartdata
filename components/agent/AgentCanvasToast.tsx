"use client";

import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { CanvasEntrySource } from "@/lib/canvas-entry";
import { CANVAS_ENTRY_LABELS } from "@/lib/canvas-entry";

export function AgentCanvasToast({
  visible,
  phase,
  source = "feed",
  skillTitle,
}: {
  visible: boolean;
  phase: "loading" | "ready" | "hidden";
  source?: CanvasEntrySource;
  skillTitle?: string;
}) {
  if (phase === "hidden" || !visible) return null;

  const labels = CANVAS_ENTRY_LABELS[source];
  const text =
    phase === "loading"
      ? labels.loading
      : skillTitle
        ? `${skillTitle} · ${labels.ready}`
        : labels.ready;

  return (
    <div
      className={cn(
        "agent-canvas-toast",
        phase === "ready" && "agent-canvas-toast-ready"
      )}
      role="status"
      aria-live="polite"
    >
      {phase === "loading" ? (
        <Loader2 className="h-4 w-4 shrink-0 animate-spin text-amber-500" />
      ) : (
        <span className="agent-canvas-toast-dot" aria-hidden />
      )}
      <span>{text}</span>
    </div>
  );
}
