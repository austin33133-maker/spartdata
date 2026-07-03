"use client";

import Link from "next/link";
import { ChevronDown, Share2 } from "lucide-react";
import type { AgentFlow } from "@/lib/agent-canvas-flow";

export function AgentCanvasHeader({
  flow,
  prompt,
  skillTitle,
  floating = false,
}: {
  flow: AgentFlow;
  prompt: string;
  skillTitle?: string;
  floating?: boolean;
}) {
  const title = prompt.trim()
    ? prompt.slice(0, 28) + (prompt.length > 28 ? "…" : "")
    : flow.sessionTitle;

  return (
    <header className={floating ? "agent-canvas-header-float" : "agent-canvas-header"}>
      <div className="flex min-w-0 items-center gap-2">
        <Link href="/" className="agent-canvas-back">
          ←
        </Link>
        <button type="button" className="agent-canvas-title">
          <span className="truncate">{title || flow.sessionTitle}</span>
          {skillTitle && (
            <span className="agent-canvas-skill-badge">{skillTitle}</span>
          )}
          <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-40" />
        </button>
      </div>
      <div className="flex items-center gap-1">
        <button type="button" className="agent-canvas-icon-btn" title="分享">
          <Share2 className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
