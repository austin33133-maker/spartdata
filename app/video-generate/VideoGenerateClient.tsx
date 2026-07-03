"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import VideoGeneratorClient from "@/app/ai-tool/video-generator/VideoGeneratorClient";
import { VideoEffectStudio } from "@/components/video/VideoEffectStudio";

function VideoGenerateRouter() {
  const searchParams = useSearchParams();
  const hasEffect = Boolean(searchParams.get("effect") || searchParams.get("model"));

  if (hasEffect) {
    return <VideoEffectStudio />;
  }

  return <VideoGeneratorClient />;
}

export default function VideoGeneratePage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm text-slate-400">Loading…</div>}>
      <VideoGenerateRouter />
    </Suspense>
  );
}
