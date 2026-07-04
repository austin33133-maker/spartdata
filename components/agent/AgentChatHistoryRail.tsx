"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  listCanvasHistory,
  newCanvasSessionId,
  removeCanvasHistory,
  type AgentChatHistoryEntry,
} from "@/lib/agent-chat-history";
import { useTranslations } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function AgentChatHistoryRail({
  activeSessionId,
  className,
}: {
  activeSessionId?: string;
  className?: string;
}) {
  const router = useRouter();
  const { t } = useTranslations();
  const [items, setItems] = useState<AgentChatHistoryEntry[]>([]);

  const refresh = () => setItems(listCanvasHistory());

  useEffect(() => {
    refresh();
    const onStorage = () => refresh();
    window.addEventListener("storage", onStorage);
    window.addEventListener("spart:canvas-history", onStorage);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("spart:canvas-history", onStorage);
    };
  }, [activeSessionId]);

  const openSession = (id: string) => {
    router.push(`/canvas?s=${encodeURIComponent(id)}`);
  };

  const startNew = () => {
    const id = newCanvasSessionId();
    router.push(`/canvas?s=${id}&mode=image&step=1`);
  };

  return (
    <aside className={cn("agent-history-rail", className)} aria-label={t.agentCanvas.historyTitle}>
      <div className="agent-history-rail-head">
        <p className="agent-history-rail-title">{t.agentCanvas.historyTitle}</p>
        <button type="button" className="agent-history-rail-new" onClick={startNew}>
          <Plus className="h-3.5 w-3.5" />
          {t.agentCanvas.newChat}
        </button>
      </div>
      <ul className="agent-history-rail-list">
        {items.length === 0 ? (
          <li className="agent-history-rail-empty">{t.agentCanvas.historyEmpty}</li>
        ) : (
          items.map((item) => (
            <li key={item.id} className="group">
              <button
                type="button"
                className={cn(
                  "agent-history-rail-item",
                  item.id === activeSessionId && "agent-history-rail-item-active"
                )}
                onClick={() => openSession(item.id)}
              >
                <span className="agent-history-rail-item-title">{item.title}</span>
                <span className="agent-history-rail-item-meta">
                  {item.mode === "video" ? t.agentCanvas.modeVideo : t.agentCanvas.modeImage}
                </span>
              </button>
              <button
                type="button"
                className="agent-history-rail-delete"
                aria-label={t.agentCanvas.deleteChat}
                onClick={(e) => {
                  e.stopPropagation();
                  removeCanvasHistory(item.id);
                  refresh();
                  if (item.id === activeSessionId) startNew();
                }}
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </li>
          ))
        )}
      </ul>
    </aside>
  );
}
