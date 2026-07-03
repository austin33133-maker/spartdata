"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Bot, Clapperboard, Sparkles, Wand2 } from "lucide-react";
import { requestComposeFocus } from "@/lib/compose-modes";

/** Kling 式 Omni 快捷条 — 生成 / 视频 / Agent / 工具 */
export function StudioOmniStrip() {
  const router = useRouter();

  return (
    <div className="studio-omni-strip">
      <button
        type="button"
        className="studio-omni-card studio-omni-card-primary"
        onClick={() => router.push("/ai-tool/image-generator")}
      >
        <Wand2 className="h-5 w-5" />
        <div className="min-w-0 text-left">
          <p className="studio-omni-title">图片生成</p>
          <p className="studio-omni-desc">Seedream · Spart 旗舰模型</p>
        </div>
        <span className="studio-omni-cta">立即体验</span>
      </button>

      <button
        type="button"
        className="studio-omni-card"
        onClick={() => router.push("/ai-tool/video-generator")}
      >
        <Clapperboard className="h-5 w-5 text-violet-500" />
        <div className="min-w-0 text-left">
          <p className="studio-omni-title">视频生成</p>
          <p className="studio-omni-desc">Seedance · 首尾帧</p>
        </div>
      </button>

      <button
        type="button"
        className="studio-omni-card"
        onClick={() => requestComposeFocus("agent")}
      >
        <Bot className="h-5 w-5 text-hermes" />
        <div className="min-w-0 text-left">
          <p className="studio-omni-title">Agent 画布</p>
          <p className="studio-omni-desc">@ skill · 智能编排</p>
        </div>
        <span className="studio-omni-badge">Agent</span>
      </button>

      <Link href="/ai-tool/apps" className="studio-omni-card">
        <Sparkles className="h-5 w-5 text-amber-500" />
        <div className="min-w-0 text-left">
          <p className="studio-omni-title">全部工具</p>
          <p className="studio-omni-desc">ComfyUI · 工作流</p>
        </div>
      </Link>
    </div>
  );
}
