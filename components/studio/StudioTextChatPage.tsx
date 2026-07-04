"use client";

import { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { ChatWaterfallPanel } from "@/components/creation/ChatWaterfallPanel";
import { StudioShell } from "@/components/studio/StudioShell";
import { useChatDock } from "@/lib/use-chat-dock";
import { useTranslations } from "@/lib/i18n";

function StudioTextChatInner() {
  const { t } = useTranslations();
  const searchParams = useSearchParams();
  const dock = useChatDock();
  const c = t.creation;

  useEffect(() => {
    const q = searchParams.get("prompt");
    if (q?.trim()) dock.setChatInput(q.trim());
  }, [searchParams, dock]);

  return (
    <div className="studio-text-chat">
      <aside className="studio-text-chat-sidebar" aria-label={c.chatTitle}>
        <p className="studio-text-chat-sidebar-title">{c.chatTitle}</p>
        <p className="studio-text-chat-sidebar-hint">{c.chatEmpty}</p>
      </aside>
      <main className="studio-text-chat-main">
        <ChatWaterfallPanel
          chatModels={dock.chatModels}
          chatModelId={dock.chatModelId}
          onChatModelChange={dock.setChatModelId}
          messages={dock.messages}
          chatInput={dock.chatInput}
          onChatInputChange={dock.setChatInput}
          loading={dock.loading}
          error={dock.error}
          scrollRef={dock.scrollRef}
          onSend={dock.sendChat}
          onClear={dock.clearChat}
          labels={{
            chatModelsLabel: c.chatModelsLabel,
            chatPlaceholder: c.chatPlaceholder,
            chatEmpty: c.chatEmpty,
            chatSend: c.chatSend,
            chatClear: c.chatClear,
            generating: c.generating,
          }}
        />
      </main>
    </div>
  );
}

export function StudioTextChatPage() {
  return (
    <StudioShell showCreationDock={false} showHeader={false}>
      <Suspense
        fallback={
          <div className="flex min-h-[50vh] items-center justify-center text-sm text-slate-400">
            …
          </div>
        }
      >
        <StudioTextChatInner />
      </Suspense>
    </StudioShell>
  );
}
