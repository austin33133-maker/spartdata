"use client";

import Link from "next/link";
import { Clock, ArrowLeft } from "lucide-react";
import { PlatformShell } from "@/components/platform/PlatformShell";
import { billingDashboardUrl } from "@/lib/billing-routes";

const FEATURE_COPY: Record<string, { title: string; desc: string }> = {
  client: {
    title: "デスクトップクライアント",
    desc: "Windows 向けローカル生图クライアントは開発中です。現在は Web Studio と API をご利用ください。",
  },
  train: {
    title: "LoRA 训练",
    desc: "云端 LoRA 训练即将上线。当前请使用生图 / 生视频与 API 能力。",
  },
  publish: {
    title: "模型发布",
    desc: "社区模型发布功能筹备中。如需对外提供 API，请使用控制台令牌与文档。",
  },
  comfyui: {
    title: "ComfyUI 云端",
    desc: "ComfyUI 工作流云端运行即将推出。请先使用 WebUI 或 API 生图。",
  },
  workflow: {
    title: "在线工作流",
    desc: "可视化工作流编排功能筹备中。",
  },
  assetmanage: {
    title: "创作者中心",
    desc: "创作者数据与发布管理即将上线。生成记录请查看「资产」页。",
  },
  workflows: {
    title: "工作流广场",
    desc: "示例工作流仅供浏览。真实运行能力即将推出。",
  },
};

interface ComingSoonPageProps {
  feature: keyof typeof FEATURE_COPY;
}

export function ComingSoonPage({ feature }: ComingSoonPageProps) {
  const copy = FEATURE_COPY[feature] ?? {
    title: "即将推出",
    desc: "该功能正在开发中，请先使用 Studio 生图、生视频与 API。",
  };

  return (
    <PlatformShell showFloatingPrompt={false} showPromoModal={false}>
      <div className="mx-auto flex max-w-lg flex-col items-center px-6 py-24 text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--bg-subtle)] ring-1 ring-[var(--border)]">
          <Clock className="h-8 w-8 text-slate-400" />
        </div>
        <p className="mt-6 text-[11px] font-bold uppercase tracking-widest text-slate-400">
          Coming soon
        </p>
        <h1 className="mt-2 text-2xl font-bold text-ink">{copy.title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-500">{copy.desc}</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/ai-tool/image-generator"
            className="btn-primary px-5 py-2.5 text-sm"
          >
            去生图
          </Link>
          <Link
            href="/apis"
            className="btn-secondary px-5 py-2.5 text-sm"
          >
            API 文档
          </Link>
          <a
            href={billingDashboardUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary px-5 py-2.5 text-sm text-hermes-700"
          >
            打开控制台
          </a>
        </div>
        <Link
          href="/"
          className="mt-10 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          返回首页
        </Link>
      </div>
    </PlatformShell>
  );
}
