"use client";

import Link from "next/link";
import { FEATURED_QUICK_MODELS } from "@/lib/data";
import { useAuth } from "@/lib/auth-context";
import { useLiveModels } from "@/lib/use-live-models";
import { useTranslations } from "@/lib/i18n";
import { PROMO } from "@/lib/promotions";
import { cn } from "@/lib/utils";

const TAG_MAP: Record<string, "newTag" | "popular" | "globalLaunch" | "hot"> = {
  New: "newTag",
  "人気": "popular",
  Pick: "popular",
};

const CARD_TINTS = [
  "from-[#fff7ed] to-[#fffbf5]",
  "from-[#fff4ed] to-[#fffaf6]",
  "from-[#fef3eb] to-[#fff8f2]",
  "from-[#fff1e8] to-[#fff9f4]",
  "from-[#fff7ed] to-[#fffbf5]",
];

const COLOR_CYCLE = [
  "bg-hermes",
  "bg-hermes-700",
  "bg-orange-500",
  "bg-hermes-600",
  "bg-hermes-800",
];

function generatorHref(modelId: string, kind: "image" | "video") {
  if (kind === "video") {
    return `/ai-tool/video-generator?modelid=${encodeURIComponent(modelId)}`;
  }
  return `/ai-tool/image-generator?modelid=${encodeURIComponent(modelId)}`;
}

export function QuickModelRow() {
  const { t } = useTranslations();
  const { user } = useAuth();
  const { imageModels, videoModels, source } = useLiveModels(user?.apiKey);

  const liveItems =
    source === "api"
      ? [...videoModels.slice(0, 3), ...imageModels.slice(0, 2)].map((m, i) => ({
          id: m.id,
          name: m.name,
          short: m.name.slice(0, 2).toUpperCase(),
          desc: m.desc,
          tag: i === 0 ? "New" : undefined,
          color: m.color || COLOR_CYCLE[i % COLOR_CYCLE.length],
          href: generatorHref(m.id, m.kind),
        }))
      : null;

  const items = liveItems && liveItems.length > 0 ? liveItems : FEATURED_QUICK_MODELS;

  return (
    <section className="mt-8">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-slate-400">
            {t.home.modelsLabel}
            {source === "api" && (
              <span className="ml-2 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                API
              </span>
            )}
          </p>
          <p className="mt-1 text-lg font-semibold tracking-tight text-ink">{t.home.modelsTitle}</p>
        </div>
      </div>

      <div className="hide-scrollbar -mx-1 flex gap-4 overflow-x-auto px-1 pb-2">
        {items.map((item, index) => {
          const tagKey = item.tag ? TAG_MAP[item.tag] ?? "hot" : null;
          return (
            <Link
              key={item.id}
              href={item.href}
              className={cn(
                "group flex min-w-[232px] shrink-0 flex-col rounded-[18px] bg-gradient-to-br p-4 ring-1 ring-black/[0.04] transition duration-150 hover:border-hermes/20 hover:shadow-premium",
                CARD_TINTS[index % CARD_TINTS.length]
              )}
            >
              <div className="flex items-start gap-3">
                <div
                  className={cn(
                    "flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-[11px] font-bold text-white shadow-sm",
                    item.color
                  )}
                >
                  {item.short}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="truncate text-[15px] font-semibold text-ink">{item.name}</span>
                    {tagKey && (
                      <span className="shrink-0 rounded-md bg-ink px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        {t.sale[tagKey]}
                      </span>
                    )}
                    {item.id.includes("seedance") && (
                      <span className="shrink-0 rounded-md bg-hermes px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        {PROMO.videoOffPct}% OFF
                      </span>
                    )}
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-[12px] leading-relaxed text-slate-500">{item.desc}</p>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
