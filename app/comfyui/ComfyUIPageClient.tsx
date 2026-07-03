"use client";

import { PlatformShell } from "@/components/platform";
import { ComfyCanvas } from "@/components/comfy/ComfyCanvas";

export default function ComfyUIPageClient() {
  return (
    <PlatformShell showFloatingPrompt={false}>
      <div className="page-header">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Workflow</p>
        <h1 className="mt-1 text-xl font-semibold tracking-tight text-ink md:text-2xl">ComfyUI 云端</h1>
        <p className="mt-1 text-[13px] text-slate-500">节点式工作流 · 拖拽编排 · 一键运行</p>
      </div>
      <ComfyCanvas />
    </PlatformShell>
  );
}
