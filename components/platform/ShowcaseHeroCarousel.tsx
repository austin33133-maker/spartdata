"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { ShowcaseMedia } from "./ShowcaseMedia";

export interface HeroSlide {
  id: string;
  title: string;
  href: string;
  categoryKey: string;
}

/** d.design 式精选大卡 — 多图/视频自动轮播 */
export function ShowcaseHeroCarousel({
  slides,
  intervalMs = 4500,
  className,
}: {
  slides: HeroSlide[];
  intervalMs?: number;
  className?: string;
}) {
  const [active, setActive] = useState(0);
  const count = slides.length;

  useEffect(() => {
    if (count <= 1) return;
    const timer = window.setInterval(() => {
      setActive((i) => (i + 1) % count);
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [count, intervalMs]);

  if (count === 0) return null;

  const slide = slides[active];

  return (
    <Link
      href={slide.href}
      className={cn(
        "studio-hero-carousel group relative block overflow-hidden rounded-[12px] bg-white ring-1 ring-[var(--border)]",
        className
      )}
    >
      {slides.map((item, idx) => (
        <div
          key={item.id}
          className={cn(
            "absolute inset-0 transition-opacity duration-700 ease-in-out",
            idx === active ? "opacity-100 z-[1]" : "pointer-events-none opacity-0 z-0"
          )}
        >
          <ShowcaseMedia
            seed={item.id}
            alt={item.title}
            categoryKey={item.categoryKey}
            fill
            className="absolute inset-0"
          />
        </div>
      ))}

      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] bg-gradient-to-t from-black/60 to-transparent p-4">
        <p className="text-[14px] font-semibold text-white">{slide.title}</p>
        <p className="mt-0.5 text-[11px] text-white/75">Spart 智能体精选 · 点击查看</p>
      </div>

      {count > 1 && (
        <div className="absolute bottom-3 right-3 z-[3] flex gap-1.5">
          {slides.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              aria-label={`Slide ${idx + 1}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setActive(idx);
              }}
              className={cn(
                "pointer-events-auto h-1.5 rounded-full transition-all",
                idx === active ? "w-5 bg-white" : "w-1.5 bg-white/45 hover:bg-white/70"
              )}
            />
          ))}
        </div>
      )}
    </Link>
  );
}
