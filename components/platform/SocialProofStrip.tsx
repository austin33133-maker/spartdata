"use client";

import Link from "next/link";
import { Quote } from "lucide-react";
import { useTranslations } from "@/lib/i18n";
import { getSocialProof } from "@/lib/social-proof";
import { buildRemixHref, getFeaturedShowcase } from "@/lib/showcase";

interface SocialProofStripProps {
  /** Compact layout for pricing page */
  variant?: "home" | "pricing";
}

export function SocialProofStrip({ variant = "home" }: SocialProofStripProps) {
  const { t, locale } = useTranslations();
  const proof = getSocialProof(locale);
  const featured = getFeaturedShowcase(locale);
  const remixHref = buildRemixHref(featured);
  const compact = variant === "pricing";

  return (
    <section
      className={
        compact
          ? "mt-10 overflow-hidden rounded-[16px] border border-[var(--border)] bg-white shadow-premium"
          : "mt-6 overflow-hidden rounded-[24px] border border-[var(--border)] bg-white shadow-premium"
      }
    >
      <div className="border-b border-[var(--border)] bg-[var(--bg-muted)] px-6 py-5 md:px-8">
        <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-hermes">
          {t.socialProof.eyebrow}
        </p>
        <h2 className="mt-2 text-lg font-bold tracking-tight text-ink md:text-xl">{t.socialProof.title}</h2>
        <p className="mt-1.5 text-sm text-slate-500">{t.socialProof.subtitle}</p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-slate-400">{t.socialProof.platformsLabel}</span>
          {proof.platforms.map((name) => (
            <span
              key={name}
              className="chip text-[12px] font-semibold text-slate-700"
            >
              {name}
            </span>
          ))}
        </div>
      </div>

      <div className="grid divide-y divide-[var(--border)] md:grid-cols-4 md:divide-x md:divide-y-0">
        {proof.metrics.map((metric) => (
          <div key={metric.label} className="px-6 py-5 text-center md:py-6">
            <p className="text-[22px] font-bold tabular-nums tracking-tight text-ink md:text-[26px]">
              {metric.value}
            </p>
            <p className="mt-1 text-[11px] font-medium leading-snug text-slate-500">{metric.label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-0 divide-y divide-[var(--border)] md:grid-cols-3 md:divide-x md:divide-y-0">
        {proof.testimonials.map((item) => (
          <figure key={item.id} className="relative px-6 py-6 md:px-7">
            <Quote className="mb-3 h-5 w-5 text-hermes/40" aria-hidden />
            <blockquote className="text-[13px] leading-relaxed text-ink md:text-[14px]">
              「{item.quote}」
            </blockquote>
            <figcaption className="mt-3 text-[11px] font-semibold text-slate-500">{item.role}</figcaption>
          </figure>
        ))}
      </div>

      <div className="flex flex-col items-center justify-between gap-3 border-t border-[var(--border)] bg-hermes-50/40 px-6 py-4 sm:flex-row md:px-8">
        <p className="text-center text-[11px] text-slate-500 sm:text-left">{t.socialProof.note}</p>
        {!compact && (
          <Link
            href={remixHref}
            className="btn-primary inline-flex shrink-0 px-6 py-2 text-[13px]"
          >
            {t.showcase.cta}
          </Link>
        )}
      </div>
    </section>
  );
}
