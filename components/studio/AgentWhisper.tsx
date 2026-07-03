"use client";

import { useEffect, useState } from "react";
import { AGENT_WHISPER_MESSAGES } from "@/lib/agent-presence-messages";

/** 智能体气泡 — 轮播短句 */
export function AgentWhisper({ className }: { className?: string }) {
  const [idx, setIdx] = useState(0);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setVisible(false);
      setTimeout(() => {
        setIdx((i) => (i + 1) % AGENT_WHISPER_MESSAGES.length);
        setVisible(true);
      }, 280);
    }, 4200);
    return () => clearInterval(timer);
  }, []);

  return (
    <p
      className={`agent-whisper ${visible ? "agent-whisper-visible" : "agent-whisper-hidden"} ${className ?? ""}`}
    >
      {AGENT_WHISPER_MESSAGES[idx]}
    </p>
  );
}
