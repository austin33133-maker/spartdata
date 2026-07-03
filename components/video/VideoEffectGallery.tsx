"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Play, Sparkles, Zap } from "lucide-react";
import {
  EFFECT_CATEGORIES,
  effectCoverGradient,
  listVideoEffects,
  type VideoEffectCategory,
} from "@/lib/video-effects";
import { cn } from "@/lib/utils";

export function VideoEffectGallery({ compact = false }: { compact?: boolean }) {
  const [category, setCategory] = useState<VideoEffectCategory>("all");
  const effects = useMemo(() => listVideoEffects(category), [category]);
  const totalCount = listVideoEffects("all").length;

  return (
    <section
      className={cn(
        !compact && "border-b border-[var(--border)] bg-[var(--bg-base)] px-6 py-10 md:px-8 md:py-12"
      )}
    >
      <div className="page-container !px-0">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Video FX Studio
            </p>
            <div className="mt-2 flex items-center gap-3">
              <h1 className="text-balance text-2xl font-semibold tracking-tight text-ink md:text-[28px]">
                视频特效库
              </h1>
              <span className="num-tabular rounded-[var(--radius-chip)] bg-[var(--bg-subtle)] px-2.5 py-1 text-[11px] font-medium text-slate-500 ring-1 ring-[var(--border)]">
                {totalCount} 可运行
              </span>
            </div>
            <p className="mt-2 max-w-xl text-[13px] leading-relaxed text-slate-500">
              精选电商、时尚、影视预设 · 支持参考图 · 一键跳转生成
            </p>
          </div>
          <Link href="/video-generate" className="btn-secondary min-h-[40px] gap-2 text-[12px]">
            <Sparkles className="h-4 w-4 text-hermes" />
            自定义生成
          </Link>
        </div>

        <div className="hide-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1">
          {EFFECT_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={category === cat.id ? "chip-active" : "chip"}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:gap-4">
          {effects.map((fx) => (
            <Link
              key={fx.id}
              href={`/video-generate?effect=${fx.id}`}
              className="surface-card group"
            >
              <div
                className={cn(
                  "relative flex aspect-video items-center justify-center bg-gradient-to-br p-4",
                  effectCoverGradient(fx.category)
                )}
              >
                <Zap className="h-7 w-7 text-white/70 transition duration-150 group-hover:text-white" strokeWidth={1.5} />
                <span className="absolute bottom-2 right-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white opacity-0 ring-1 ring-white/20 backdrop-blur-sm transition duration-150 group-hover:opacity-100">
                  <Play className="h-3 w-3 fill-current" />
                </span>
              </div>
              <div className="border-t border-[var(--border)] p-3">
                <p className="line-clamp-1 text-[13px] font-semibold tracking-tight text-ink">
                  {fx.name}
                </p>
                <p className="num-tabular mt-1 text-[11px] text-slate-400">
                  {fx.model}
                  <span className="mx-1 text-slate-300">·</span>
                  {fx.cost} pt
                </p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {fx.tags.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="rounded-md bg-[var(--bg-subtle)] px-1.5 py-0.5 text-[10px] font-medium text-slate-500"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
