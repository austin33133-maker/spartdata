"use client";

import { Suspense } from "react";
import { WebUIPage } from "@/components/studio/WebUIPanel";

export default function GeneratePage() {
  return (
    <Suspense fallback={<div className="flex min-h-[50vh] items-center justify-center text-sm text-slate-400">加载中…</div>}>
      <WebUIPage />
    </Suspense>
  );
}
