"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Heart, ImageIcon, Video } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { StudioShell } from "@/components/studio/StudioShell";
import {
  filterAssetHistory,
  loadAssetHistory,
  syncAssetHistoryFromServer,
  toggleAssetFavorite,
  type AssetRecord,
} from "@/lib/asset-history";
import { useAuth } from "@/lib/auth-context";
import { goToLogin } from "@/lib/auth-return";
import { useTranslations } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type LibraryTab = "history" | "favorites";

/** d.design 式 — 画像・動画の創作記録を一箇所に統合 */
export function AssetLibraryPage() {
  const { t } = useTranslations();
  const { isLoggedIn } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [items, setItems] = useState<AssetRecord[]>([]);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");

  const tab: LibraryTab = searchParams.get("tab") === "favorites" ? "favorites" : "history";
  const typeParam = searchParams.get("type");
  const typeFilter =
    typeParam === "image"
      ? t.asset.typeImage
      : typeParam === "video"
        ? t.asset.typeVideo
        : t.asset.typeAll;

  const setQuery = useCallback(
    (patch: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value === null || value === "") params.delete(key);
        else params.set(key, value);
      }
      router.replace(`/asset?${params.toString()}`, { scroll: false });
    },
    [router, searchParams]
  );

  useEffect(() => {
    if (isLoggedIn) {
      void syncAssetHistoryFromServer().then(setItems);
    } else {
      setItems(loadAssetHistory());
    }
  }, [isLoggedIn]);

  const filtered = useMemo(
    () =>
      filterAssetHistory(items, {
        type: typeFilter,
        start,
        end,
        favoritesOnly: tab === "favorites",
      }),
    [items, typeFilter, start, end, tab]
  );

  const imageCount = useMemo(() => items.filter((i) => i.type === "image").length, [items]);
  const videoCount = useMemo(() => items.filter((i) => i.type === "video").length, [items]);

  const handleFavorite = (id: string) => {
    setItems(toggleAssetFavorite(id));
  };

  return (
    <StudioShell showCreationDock={false} showPromoModal={false}>
      <div className="studio-canvas studio-asset-library">
        <div className="studio-canvas-inner mx-auto max-w-6xl px-4 py-6 md:px-6">
          <header className="mb-6">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {t.nav.assets}
            </p>
            <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">{t.asset.pageTitle}</h1>
            <p className="mt-2 text-[13px] leading-relaxed text-slate-500">{t.asset.emptyHint}</p>
          </header>

          <div className="asset-library-tabs">
            <button
              type="button"
              className={cn("asset-library-tab", tab === "history" && "asset-library-tab-active")}
              onClick={() => setQuery({ tab: null })}
            >
              {t.asset.tabHistory}
              <span className="asset-library-tab-count">{items.length}</span>
            </button>
            <button
              type="button"
              className={cn("asset-library-tab", tab === "favorites" && "asset-library-tab-active")}
              onClick={() => setQuery({ tab: "favorites" })}
            >
              {t.asset.tabFavorites}
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <div className="asset-library-type-pills">
              <button
                type="button"
                className={cn(
                  "asset-library-type-pill",
                  typeParam !== "image" && typeParam !== "video" && "asset-library-type-pill-active"
                )}
                onClick={() => setQuery({ type: null })}
              >
                {t.asset.typeAll}
              </button>
              <button
                type="button"
                className={cn(
                  "asset-library-type-pill",
                  typeParam === "image" && "asset-library-type-pill-active"
                )}
                onClick={() => setQuery({ type: "image" })}
              >
                <ImageIcon className="h-3.5 w-3.5" />
                {t.asset.typeImage}
                <span className="text-[10px] opacity-70">{imageCount}</span>
              </button>
              <button
                type="button"
                className={cn(
                  "asset-library-type-pill",
                  typeParam === "video" && "asset-library-type-pill-active"
                )}
                onClick={() => setQuery({ type: "video" })}
              >
                <Video className="h-3.5 w-3.5" />
                {t.asset.typeVideo}
                <span className="text-[10px] opacity-70">{videoCount}</span>
              </button>
            </div>

            <div className="ml-auto flex flex-wrap items-center gap-2">
              <input
                type="date"
                value={start}
                onChange={(e) => setStart(e.target.value)}
                className="asset-library-date-input"
                aria-label={t.asset.startDate}
              />
              <span className="text-sm text-slate-300">—</span>
              <input
                type="date"
                value={end}
                onChange={(e) => setEnd(e.target.value)}
                className="asset-library-date-input"
                aria-label={t.asset.endDate}
              />
            </div>
          </div>

          {!isLoggedIn ? (
            <div className="mt-10 rounded-[var(--radius-lg)] border border-dashed border-[#e8ecf1] bg-white py-20 text-center shadow-[var(--shadow-sm)]">
              <p className="text-sm text-slate-500">{t.asset.emptyHint}</p>
              <button
                type="button"
                onClick={() => goToLogin("/asset")}
                className="mt-4 inline-flex rounded-full bg-ink px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-ink-800"
              >
                {t.asset.loginCta}
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={tab === "favorites" ? Heart : ImageIcon}
              title={tab === "favorites" ? t.asset.tabFavorites : t.asset.empty}
              description={t.asset.emptyHint}
              actionLabel={t.home.openAgent ?? "Studio"}
              actionHref="/"
              className="mt-10"
            />
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {filtered.map((item) => (
                <article
                  key={item.id}
                  className="group overflow-hidden rounded-[var(--radius-lg)] border border-[#ebebeb] bg-white shadow-[var(--shadow-sm)] transition duration-[var(--dur-base)] ease-[var(--ease-soft)] hover:shadow-md"
                >
                  <div className="relative aspect-square bg-[#f7f8fa]">
                    {item.type === "video" ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <video src={item.url} className="h-full w-full object-cover" muted playsInline />
                    ) : (
                      <Image
                        src={item.url}
                        alt={item.prompt || item.model}
                        fill
                        className="object-cover"
                        sizes="240px"
                        unoptimized
                      />
                    )}
                    <span
                      className={cn(
                        "absolute left-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-medium",
                        item.type === "video"
                          ? "bg-violet-500/90 text-white"
                          : "bg-slate-900/70 text-white"
                      )}
                    >
                      {item.type === "video" ? t.asset.typeVideo : t.asset.typeImage}
                    </span>
                    <button
                      type="button"
                      className={cn(
                        "absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white/90 shadow-sm transition hover:scale-105",
                        item.favorite && "text-red-500"
                      )}
                      aria-label={t.asset.favorites}
                      onClick={() => handleFavorite(item.id)}
                    >
                      <Heart className={cn("h-4 w-4", item.favorite && "fill-current")} />
                    </button>
                  </div>
                  <div className="border-t border-[#f0f0f0] p-2.5">
                    <p className="line-clamp-1 text-[11px] font-medium text-ink">{item.model || "—"}</p>
                    <p className="mt-0.5 line-clamp-2 text-[11px] leading-snug text-slate-500">
                      {item.prompt || "—"}
                    </p>
                    <p className="mt-1 text-[10px] text-slate-400">{item.createdAt.slice(0, 10)}</p>
                  </div>
                </article>
              ))}
            </div>
          )}

          <p className="mt-8 text-center text-[12px] text-slate-400">
            <Link href="/ai-tool/image-generator" className="text-hermes hover:underline">
              {t.nav.imageGen}
            </Link>
            {" · "}
            <Link href="/ai-tool/video-generator" className="text-hermes hover:underline">
              {t.nav.videoGen}
            </Link>
          </p>
        </div>
      </div>
    </StudioShell>
  );
}
