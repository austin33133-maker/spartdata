"use client";

import { ChevronDown } from "lucide-react";
import { useStudioBrowseContext } from "@/lib/studio-browse-context";

/** 首屏底部轻提示 — 引导进入 browse 信息流 */
export function StudioHomeScrollHint() {
  const browse = useStudioBrowseContext();
  if (browse?.browseMode) return null;

  return (
    <button
      type="button"
      className="studio-home-scroll-hint"
      onClick={() => browse?.enterBrowseMode()}
    >
      <span>向下探索灵感</span>
      <ChevronDown className="h-4 w-4 animate-bounce" aria-hidden />
    </button>
  );
}
