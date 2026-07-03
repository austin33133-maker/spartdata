"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useTranslations } from "@/lib/i18n";
import { PROMO } from "@/lib/promotions";

const LINKS = [
  {
    id: "video",
    href: "/ai-tool/video-generator?model=seedance-2",
    labelKey: "videoTitle" as const,
    badge: `${PROMO.videoOffPct}% OFF`,
  },
  {
    id: "studio",
    href: "/ai-tool/image-generator",
    labelKey: "studioTitle" as const,
  },
  {
    id: "qwen",
    href: "/ai-tool/image-generator?model=qwen-image",
    labelKey: "welcomeTitle" as const,
  },
] as const;

export function HeroQuickLinks() {
  const { t, tf } = useTranslations();

  return (
    <nav
      aria-label="Quick links"
      className="mt-8 flex flex-wrap items-center gap-x-1 gap-y-2 border-b border-[var(--border)] pb-5 text-[13px]"
    >
      {LINKS.map((link, i) => {
        const label =
          link.labelKey === "welcomeTitle" ? tf(t.hero.welcomeTitle) : t.hero[link.labelKey];

        return (
          <span key={link.id} className="inline-flex items-center">
            {i > 0 && <span className="mx-3 hidden text-slate-300 sm:inline">·</span>}
            <Link
              href={link.href}
              className="group inline-flex items-center gap-1.5 font-medium text-slate-600 transition hover:text-hermes"
            >
              {label}
              {"badge" in link && link.badge && (
                <span className="rounded-full bg-hermes-50 px-2 py-0.5 text-[10px] font-semibold text-hermes">
                  {link.badge}
                </span>
              )}
              <ArrowRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
            </Link>
          </span>
        );
      })}
    </nav>
  );
}
