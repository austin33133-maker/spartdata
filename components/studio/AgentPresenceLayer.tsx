"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { SpartPotato } from "@/components/brand/SpartPotato";
import { AGENT_PRESENCE_MESSAGES } from "@/lib/agent-presence-messages";
import { pathHasInlineCompose, requestComposeFocus } from "@/lib/compose-modes";
import { cn } from "@/lib/utils";

/** 全站智能体氛围 — 环境光 + 待命浮条 */
export function AgentPresenceLayer({ showCompose }: { showCompose?: boolean }) {
  const pathname = usePathname();
  const router = useRouter();
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    const t = setInterval(
      () => setMsgIdx((i) => (i + 1) % AGENT_PRESENCE_MESSAGES.length),
      4500
    );
    return () => clearInterval(t);
  }, []);

  const hidden =
    pathname.startsWith("/login") ||
    pathname.startsWith("/register") ||
    pathname.startsWith("/canvas");

  if (hidden) return null;

  const inlineCompose = pathHasInlineCompose(pathname);

  const openAgent = (e: React.MouseEvent) => {
    if (inlineCompose) {
      e.preventDefault();
      requestComposeFocus("agent");
      return;
    }
    router.push("/canvas");
  };

  return (
    <>
      <div className="agent-ambient-glow" aria-hidden />
      {inlineCompose ? (
        <button
          type="button"
          onClick={openAgent}
          className={cn(
            "agent-presence-pill",
            showCompose && "agent-presence-pill-with-compose"
          )}
          title="在当前页使用 Agent"
        >
          <span className="agent-presence-dot" aria-hidden />
          <SpartPotato size="xs" alive glow={false} />
          <span className="agent-presence-text">{AGENT_PRESENCE_MESSAGES[msgIdx]}</span>
        </button>
      ) : (
        <Link
          href="/canvas"
          className={cn(
            "agent-presence-pill",
            showCompose && "agent-presence-pill-with-compose"
          )}
          title="打开 Agent 画布"
        >
          <span className="agent-presence-dot" aria-hidden />
          <SpartPotato size="xs" alive glow={false} />
          <span className="agent-presence-text">{AGENT_PRESENCE_MESSAGES[msgIdx]}</span>
        </Link>
      )}
    </>
  );
}
