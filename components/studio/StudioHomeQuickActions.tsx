"use client";

import { useRouter } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { ShowcaseMedia } from "@/components/platform/ShowcaseMedia";
import { canvasEntryUrl } from "@/lib/agent-canvas-flow";
import { HOME_QUICK_ACTIONS } from "@/lib/spart-themes";

/** 堆友式四列快捷入口 */
export function StudioHomeQuickActions() {
  const router = useRouter();

  return (
    <div className="studio-quick-actions-duiyou">
      {HOME_QUICK_ACTIONS.map((action) => (
        <button
          key={action.label}
          type="button"
          className="studio-quick-action-duiyou group"
          onClick={() => router.push(canvasEntryUrl(action.prompt, action.mode))}
        >
          <div className="studio-quick-action-duiyou-bg">
            <ShowcaseMedia seed={action.seed} alt={action.label} fill hoverScale />
          </div>
          <span className="studio-quick-action-duiyou-label">
            {action.label}
            <ChevronRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
          </span>
        </button>
      ))}
    </div>
  );
}
