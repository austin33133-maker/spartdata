"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ShowcaseMedia } from "@/components/platform/ShowcaseMedia";
import { HOME_FEATURED_HERO } from "@/lib/spart-themes";
import { cn } from "@/lib/utils";

/** 堆友式精选 Hero — 左轮播 + 右三卡 */
export function StudioHomeFeaturedHero() {
  const slides = HOME_FEATURED_HERO.slides;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  return (
    <div className="studio-featured-hero">
      <div className="studio-featured-hero-carousel group">
        {slides.map((slide, i) => (
          <Link
            key={slide.id}
            href={slide.href}
            className={cn(
              "studio-featured-hero-slide",
              i === index && "studio-featured-hero-slide-active"
            )}
          >
            <ShowcaseMedia
              seed={slide.id}
              alt={slide.title}
              categoryKey={slide.categoryKey}
              fill
              className="absolute inset-0"
            />
            <div className="studio-featured-hero-slide-shade" />
            <p className="studio-featured-hero-slide-title">{slide.title}</p>
          </Link>
        ))}
        <button
          type="button"
          className="studio-featured-hero-nav studio-featured-hero-nav-prev"
          aria-label="上一张"
          onClick={(e) => {
            e.preventDefault();
            setIndex((i) => (i - 1 + slides.length) % slides.length);
          }}
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          className="studio-featured-hero-nav studio-featured-hero-nav-next"
          aria-label="下一张"
          onClick={(e) => {
            e.preventDefault();
            setIndex((i) => (i + 1) % slides.length);
          }}
        >
          <ChevronRight className="h-5 w-5" />
        </button>
        <div className="studio-featured-hero-dots">
          {slides.map((slide, i) => (
            <button
              key={slide.id}
              type="button"
              aria-label={`第 ${i + 1} 张`}
              className={cn(
                "studio-featured-hero-dot",
                i === index && "studio-featured-hero-dot-active"
              )}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      </div>

      {HOME_FEATURED_HERO.sideCards.map((card) => (
        <Link key={card.id} href={card.href} className="studio-featured-hero-side">
          <ShowcaseMedia
            seed={card.id}
            alt={card.title}
            categoryKey={card.categoryKey}
            fill
            className="absolute inset-0"
          />
          <div className="studio-featured-hero-side-shade" />
          <div className="studio-featured-hero-side-foot">
            <p className="studio-featured-hero-side-title">{card.title}</p>
            <span className="studio-featured-hero-side-cta">{card.cta}</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
