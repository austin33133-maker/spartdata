"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { GenerationTaskCard } from "@/components/creation/GenerationTaskCard";
import { useCreationEngine } from "@/lib/creation-engine-context";
import { useTranslations } from "@/lib/i18n";

/** d.design 式首页 — 生成任务 inline 展示在信息流顶部，非居中浮层 */
export function StudioHomeGenerationFeed() {
  const engine = useCreationEngine();
  const { t } = useTranslations();
  const feedRef = useRef<HTMLDivElement>(null);
  const prevCount = useRef(0);

  const feedTasks = engine.tasks.filter((task) => !task.sourceWorkId);

  useEffect(() => {
    if (feedTasks.length > prevCount.current) {
      feedRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    prevCount.current = feedTasks.length;
  }, [feedTasks.length]);

  if (feedTasks.length === 0) return null;

  return (
    <section
      id="studio-home-generation-feed"
      ref={feedRef}
      className="studio-home-generation-feed mb-4 scroll-mt-4"
    >
      <div className="mb-3 flex items-center justify-between px-1">
        <span className="text-[12px] font-medium text-slate-500">
          {engine.runningCount > 0 ? engine.t.creation.queueRunning : t.asset.tabHistory}
        </span>
        <Link href="/asset" className="text-[12px] font-semibold text-hermes hover:underline">
          {t.asset.viewAll}
        </Link>
      </div>
      <div className="space-y-8">
        {feedTasks.map((task) => (
          <GenerationTaskCard
            key={task.id}
            task={task}
            generatingLabel={engine.t.creation.generating}
            exploreVideo={engine.t.creation.exploreVideo}
            regenerateLabel={engine.t.creation.regenerate}
            reeditLabel={engine.t.creation.reedit}
            onRegenerate={engine.handleRegenerate}
            onReedit={engine.handleReedit}
            onTaskPatch={engine.patchTask}
          />
        ))}
      </div>
    </section>
  );
}
