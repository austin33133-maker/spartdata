"use client";



import Link from "next/link";

import { Play, Sparkles, Zap } from "lucide-react";

import { useTranslations } from "@/lib/i18n";

import { PROMO } from "@/lib/promotions";



const HEROES = [

  {

    id: "seedance",

    href: "/ai-tool/video-generator?model=seedance-2",

    icon: Play,

    badgeKey: "videoBadge" as const,

    titleKey: "videoTitle" as const,

    subKey: "videoSub" as const,

    ctaKey: "videoCta" as const,

    accent: "border-hermes/20 bg-hermes-50/40",

    iconClass: "text-hermes/30 group-hover:text-hermes/50",

  },

  {

    id: "studio",

    href: "/ai-tool/image-generator",

    icon: Sparkles,

    badgeKey: null,

    titleKey: "studioTitle" as const,

    subKey: "studioSub" as const,

    ctaKey: "studioCta" as const,

    accent: "border-[var(--border)] bg-white",

    iconClass: "text-slate-200 group-hover:text-hermes/30",

  },

  {

    id: "qwen",

    href: "/ai-tool/image-generator?model=qwen-image",

    icon: Zap,

    badgeKey: "welcomeBadge" as const,

    titleKey: "welcomeTitle" as const,

    subKey: "welcomeSub" as const,

    ctaKey: "videoCta" as const,

    accent: "border-hermes/15 bg-gradient-to-br from-white to-hermes-50/30",

    iconClass: "text-hermes/25 group-hover:text-hermes/40",

  },

];



export function HeroBannerRow() {

  const { t, tf } = useTranslations();



  return (

    <section className="grid gap-4 md:grid-cols-3">

      {HEROES.map((hero) => {

        const Icon = hero.icon;

        const title =

          hero.titleKey === "welcomeTitle" ? tf(t.hero[hero.titleKey]) : t.hero[hero.titleKey];

        const sub =

          hero.subKey === "welcomeSub" || hero.subKey === "videoSub"

            ? tf(t.hero[hero.subKey])

            : t.hero[hero.subKey];



        return (

          <Link

            key={hero.id}

            href={hero.href}

            className={`group relative min-h-[196px] overflow-hidden rounded-[20px] border p-6 shadow-premium transition duration-150 hover:border-hermes/30 hover:shadow-premium-lg ${hero.accent}`}

          >

            {Icon && (

              <Icon

                className={`absolute right-5 top-5 h-9 w-9 transition ${hero.iconClass}`}

              />

            )}

            <div className="relative flex h-full flex-col">

              {hero.badgeKey && (

                <span className="inline-flex w-fit rounded-full bg-hermes px-3 py-1 text-[11px] font-semibold text-white">

                  {hero.id === "seedance"

                    ? `${PROMO.videoOffPct}% OFF · ${t.hero[hero.badgeKey]}`

                    : t.hero[hero.badgeKey]}

                </span>

              )}

              <h3 className="mt-4 text-[22px] font-bold leading-tight tracking-tight text-ink md:text-2xl">

                {title}

              </h3>

              <p className="mt-2 max-w-[92%] text-sm leading-relaxed text-slate-600">{sub}</p>

              <span className="btn-primary mt-auto inline-flex w-fit px-5 py-2 text-[13px]">

                {t.hero[hero.ctaKey]}

              </span>

            </div>

          </Link>

        );

      })}

    </section>

  );

}


