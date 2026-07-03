"use client";

import Link from "next/link";
import { Sparkles } from "lucide-react";
import { ShowcaseImage } from "./ShowcaseImage";
import { buildRemixHref, getFeaturedShowcase } from "@/lib/showcase";
import { useTranslations } from "@/lib/i18n";

export function ShowcaseHero() {
  const { t, tf, locale } = useTranslations();
  const featured = getFeaturedShowcase(locale);
  const remixHref = buildRemixHref(featured);

  return (
    <section className="overflow-hidden rounded-[16px] ring-1 ring-[var(--border)]">
      <div className="grid md:min-h-[420px] md:grid-cols-[1.15fr_1fr]">
        <div className="order-1 flex flex-col justify-center px-6 py-7 md:order-2 md:px-12 md:py-12">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-[var(--radius-chip)] bg-[var(--hermes-muted)] px-3 py-1 text-[11px] font-semibold text-hermes">
            <Sparkles className="h-3.5 w-3.5" />
            {t.showcase.badge}
          </span>
          <h1 className="mt-4 text-balance text-[26px] font-semibold leading-[1.12] tracking-tight text-ink md:mt-5 md:text-[40px]">
            {t.showcase.headline}
          </h1>
          <p className="mt-2.5 max-w-md text-[14px] leading-relaxed text-slate-600 md:mt-3 md:text-[15px]">
            {t.showcase.subhead}
          </p>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center md:mt-7">
            <Link href={remixHref} className="btn-primary w-full sm:w-auto">
              {t.showcase.cta}
            </Link>
            <Link
              href="/inspiration"
              className="btn-ghost min-h-[44px] text-[13px] font-semibold text-slate-500 hover:text-hermes"
            >
              {t.showcase.more}
            </Link>
          </div>

          <p className="num-tabular mt-4 hidden text-xs text-slate-400 md:block">
            {featured.title} · {featured.modelName} · {featured.params.width}×{featured.params.height}
            {featured.costPt != null && ` · ${tf(t.showcase.cost, { cost: String(featured.costPt) })}`}
          </p>
        </div>

        <div className="relative order-2 min-h-[200px] md:order-1 md:min-h-full">
          <ShowcaseImage
            seed={featured.id}
            alt={featured.title}
            fill
            className="hero-image-zoom"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-white/20" />
        </div>
      </div>
    </section>
  );
}
