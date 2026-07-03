"use client";

import { useRef } from "react";
import { GenerationFeed } from "@/components/creation/GenerationFeed";
import { CreditsReminderToast } from "@/components/creation/CreditsReminderToast";
import { SameStyleRow } from "@/components/creation/SameStyleRow";
import { useCreationEngine } from "@/lib/creation-engine-context";

/** Generator page body — scrollable feed above the shared floating dock. */
export function CreationHubFeed() {
  const feedRef = useRef<HTMLDivElement>(null);
  const engine = useCreationEngine();

  const scrollToBottom = () => {
    feedRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    window.scrollTo({ top: document.body.scrollHeight, behavior: "smooth" });
  };

  return (
    <div className="relative min-h-full">
      <GenerationFeed
        ref={feedRef}
        tasks={engine.tasks}
        emptyHint={engine.t.creation.feedEmpty}
        generatingLabel={engine.t.creation.generating}
        exploreVideo={engine.t.creation.exploreVideo}
        regenerateLabel={engine.t.creation.regenerate}
        reeditLabel={engine.t.creation.reedit}
        onRegenerate={engine.handleRegenerate}
        onReedit={(task) => {
          engine.handleReedit(task);
          scrollToBottom();
        }}
      />

      {engine.tasks.length === 0 && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[300px] px-6">
          <SameStyleRow />
        </div>
      )}

      <CreditsReminderToast
        title={engine.t.creation.creditsReminderTitle}
        subtitle={engine.t.creation.creditsReminderSub}
        cta={engine.t.creation.creditsReminderCta}
      />
    </div>
  );
}
