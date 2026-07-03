"use client";

import { forwardRef } from "react";
import type { GenTask } from "@/lib/creation-queue";
import { GenerationTaskCard } from "./GenerationTaskCard";

interface GenerationFeedProps {
  tasks: GenTask[];
  emptyHint: string;
  generatingLabel: string;
  exploreVideo: string;
  regenerateLabel: string;
  reeditLabel: string;
  onRegenerate?: (task: GenTask) => void;
  onReedit?: (task: GenTask) => void;
  onTaskPatch?: (taskId: string, patch: Partial<GenTask>) => void;
}

export const GenerationFeed = forwardRef<HTMLDivElement, GenerationFeedProps>(
  function GenerationFeed(
    { tasks, emptyHint, generatingLabel, exploreVideo, regenerateLabel, reeditLabel, onRegenerate, onReedit, onTaskPatch },
    ref
  ) {
    if (tasks.length === 0) {
      return (
        <div ref={ref} className="flex flex-1 flex-col items-center justify-center px-6 pb-[300px] pt-16">
          <div className="max-w-sm text-center">
            <div className="mx-auto mb-4 h-20 w-20 rounded-2xl bg-hermes-50 ring-1 ring-hermes/15" />
            <p className="text-sm text-slate-400">{emptyHint}</p>
          </div>
        </div>
      );
    }

    return (
      <div ref={ref} className="mx-auto w-full max-w-[720px] space-y-10 px-6 pb-[300px] pt-8">
        {tasks.map((task) => (
          <GenerationTaskCard
            key={task.id}
            task={task}
            generatingLabel={generatingLabel}
            exploreVideo={exploreVideo}
            regenerateLabel={regenerateLabel}
            reeditLabel={reeditLabel}
            onRegenerate={onRegenerate}
            onReedit={onReedit}
            onTaskPatch={onTaskPatch}
          />
        ))}
      </div>
    );
  }
);
