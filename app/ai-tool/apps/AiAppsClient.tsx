"use client";

import { Suspense } from "react";
import { AiAppsHub } from "@/components/apps/AiAppsHub";

export default function AiAppsClient() {
  return (
    <Suspense fallback={<div className="flex flex-1 items-center justify-center text-sm text-slate-400">Loading…</div>}>
      <AiAppsHub />
    </Suspense>
  );
}
