"use client";

import { Loader2, MessageSquare, Send, Sparkles, Trash2 } from "lucide-react";
import { STUDIO_CHAT_CATALOG, type ChatModelOption } from "@/lib/chat-models";
import type { ChatBubble } from "@/lib/use-chat-dock";
import { cn } from "@/lib/utils";

interface ChatWaterfallPanelProps {
  compact?: boolean;
  chatModels?: ChatModelOption[];
  chatModelId: string;
  onChatModelChange: (id: string) => void;
  messages: ChatBubble[];
  chatInput: string;
  onChatInputChange: (v: string) => void;
  loading: boolean;
  error: string | null;
  scrollRef: React.RefObject<HTMLDivElement>;
  onSend: () => void;
  onClear: () => void;
  labels: {
    chatModelsLabel: string;
    chatPlaceholder: string;
    chatEmpty: string;
    chatSend: string;
    chatClear: string;
    generating: string;
  };
}

const BRAND_ORDER = ["OpenAI", "Anthropic", "Google", "DeepSeek", "Moonshot", "智谱", "MiniMax"];

function groupByBrand(models: ChatModelOption[]): [string, ChatModelOption[]][] {
  const map = new Map<string, ChatModelOption[]>();
  for (const m of models) {
    const list = map.get(m.brand) ?? [];
    list.push(m);
    map.set(m.brand, list);
  }
  const ordered = BRAND_ORDER.filter((b) => map.has(b)).map((b) => [b, map.get(b)!] as [string, ChatModelOption[]]);
  for (const [brand, list] of Array.from(map.entries())) {
    if (!BRAND_ORDER.includes(brand)) ordered.push([brand, list]);
  }
  return ordered;
}

export function ChatWaterfallPanel({
  compact = false,
  chatModels = STUDIO_CHAT_CATALOG,
  chatModelId,
  onChatModelChange,
  messages,
  chatInput,
  onChatInputChange,
  loading,
  error,
  scrollRef,
  onSend,
  onClear,
  labels,
}: ChatWaterfallPanelProps) {
  const visible = messages.filter((m) => m.modelId === chatModelId);
  const groups = groupByBrand(chatModels);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-[12px] font-semibold text-slate-600">
          <Sparkles className="h-4 w-4 text-hermes" />
          {labels.chatModelsLabel}
          <span className="num-tabular rounded-[var(--radius-chip)] bg-[var(--bg-subtle)] px-2 py-0.5 text-[10px] font-medium text-slate-400 ring-1 ring-[var(--border)]">
            {chatModels.length}
          </span>
        </div>
        {visible.length > 0 && (
          <button type="button" onClick={onClear} className="btn-ghost min-h-[32px] gap-1 px-2 text-[11px] text-slate-400">
            <Trash2 className="h-3 w-3" />
            {labels.chatClear}
          </button>
        )}
      </div>

      <div
        className={cn(
          "surface-panel bg-[var(--bg-muted)] p-3",
          compact ? "max-h-[min(32vh,240px)] overflow-y-auto" : ""
        )}
      >
        <div className="space-y-2.5">
          {groups.map(([brand, models]) => (
            <div key={brand} className="rounded-[var(--radius-surface)] bg-white p-2 ring-1 ring-[var(--border)]">
              <p className="mb-1.5 px-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                {brand}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {models.map((model) => {
                  const active = chatModelId === model.id;
                  return (
                    <button
                      key={model.id}
                      type="button"
                      onClick={() => onChatModelChange(model.id)}
                      className={cn(
                        "rounded-[var(--radius-button)] px-2.5 py-1.5 text-left transition duration-150",
                        active
                          ? "bg-ink text-white"
                          : "bg-[var(--bg-subtle)] text-slate-700 ring-1 ring-[var(--border)] hover:ring-hermes/30"
                      )}
                    >
                      <span className="text-[11px] font-semibold leading-tight">{model.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div
        ref={scrollRef}
        className={cn(
          "space-y-3 overflow-y-auto rounded-[var(--radius-surface)] bg-[var(--bg-subtle)] p-3 ring-1 ring-[var(--border)]",
          compact ? "max-h-[min(28vh,220px)] min-h-[96px]" : "max-h-[min(38vh,280px)] min-h-[120px]"
        )}
      >
        {visible.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-8 text-center">
            <MessageSquare className="h-8 w-8 text-slate-200" strokeWidth={1.5} />
            <p className="max-w-[280px] text-[13px] leading-relaxed text-slate-400">{labels.chatEmpty}</p>
          </div>
        ) : (
          visible.map((msg) => (
            <div key={msg.id} className={cn("flex", msg.role === "user" ? "justify-end" : "justify-start")}>
              <div
                className={cn(
                  "max-w-[88%] whitespace-pre-wrap break-words rounded-[var(--radius-surface)] px-3.5 py-2.5 text-[13px] leading-relaxed",
                  msg.role === "user"
                    ? "rounded-br-md bg-hermes text-white"
                    : "rounded-bl-md bg-white text-ink ring-1 ring-[var(--border)]"
                )}
              >
                {msg.content}
              </div>
            </div>
          ))
        )}
        {loading && (
          <div className="flex justify-start">
            <div className="flex items-center gap-2 rounded-[var(--radius-surface)] bg-white px-3 py-2 text-[12px] text-slate-500 ring-1 ring-[var(--border)]">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              {labels.generating}
            </div>
          </div>
        )}
      </div>

      {error && <p className="rounded-[var(--radius-surface)] bg-red-50 px-3 py-2 text-[12px] text-red-600">{error}</p>}

      <div className="flex items-end gap-2 border-t border-[var(--border)] pt-3">
        <textarea
          value={chatInput}
          onChange={(e) => onChatInputChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              onSend();
            }
          }}
          placeholder={labels.chatPlaceholder}
          rows={2}
          className="textarea-field min-h-[44px] flex-1"
        />
        <button
          type="button"
          disabled={loading || !chatInput.trim()}
          onClick={onSend}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-button)] bg-ink text-white transition duration-150 disabled:opacity-50"
          aria-label={labels.chatSend}
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </button>
      </div>
    </div>
  );
}
