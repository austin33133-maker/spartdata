"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useState } from "react";
import { ImageIcon } from "lucide-react";
import type { HomeCategoryId, HomeFeedTabId } from "@/lib/spart-themes";
import { filterFeedItems, sortFeedItems } from "@/lib/feed-filter";
import { loadAssetHistory, syncAssetHistoryFromServer, type AssetRecord } from "@/lib/asset-history";
import { useAuth } from "@/lib/auth-context";
import { useTranslations } from "@/lib/i18n";
import { useFeedInfiniteScroll } from "@/lib/use-feed-infinite-scroll";
import { useInspirationWorks } from "@/lib/use-inspiration-works";
import { useStudioBrowseContext } from "@/lib/studio-browse-context";
import { StudioFeedCard, type FeedCardItem } from "./StudioFeedCard";
import { StudioFeedToolbar } from "./StudioFeedToolbar";
import { StudioHomeGenerationFeed } from "./StudioHomeGenerationFeed";
import { StudioHomeCompose } from "./StudioHomeCompose";
import { StudioHomeWelcome } from "./StudioHomeWelcome";
import { StudioCategoryNav } from "./StudioCategoryNav";
import { StudioTemplateCards } from "./StudioTemplateCards";
import { StudioDiscoverTags } from "./StudioDiscoverTags";
import { StudioHomeScrollHint } from "./StudioHomeScrollHint";
import { AssetUnifiedHint } from "@/components/asset/AssetUnifiedHint";
import { EmptyState } from "@/components/ui/EmptyState";
import { FeedGridSkeleton, Skeleton } from "@/components/ui/Skeleton";

const StudioHomeFeaturedHero = dynamic(
  () => import("./StudioHomeFeaturedHero").then((m) => m.StudioHomeFeaturedHero),
  { loading: () => null }
);
const StudioSiteFooter = dynamic(
  () => import("./StudioSiteFooter").then((m) => m.StudioSiteFooter),
  { loading: () => null }
);

/** d.design 式首页 — 居中创作框 + 分类模板 + 滚动后底部 Dock + 信息流 */
export function StudioHome() {
  const { isLoggedIn } = useAuth();
  const { t } = useTranslations();
  const browse = useStudioBrowseContext();
  const browseMode = browse?.browseMode ?? false;
  const { works: apiWorks, loaded: apiLoaded } = useInspirationWorks();
  const [assets, setAssets] = useState<AssetRecord[]>([]);
  const [tab, setTab] = useState<HomeFeedTabId>("featured");
  const [chip, setChip] = useState("全部");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState(t.home.sortRecommend);
  const [categoryId, setCategoryId] = useState<HomeCategoryId | null>(null);
  const [expandedSameStyleId, setExpandedSameStyleId] = useState<string | null>(null);

  const sortOptions = [t.home.sortRecommend, t.home.sortNew, t.home.sortHot];

  const handleCategoryChange = (id: HomeCategoryId) => {
    setCategoryId((prev) => (prev === id ? null : id));
  };

  useEffect(() => {
    if (isLoggedIn) {
      void syncAssetHistoryFromServer()
        .then(setAssets)
        .catch(() => setAssets(loadAssetHistory()));
    } else {
      setAssets(loadAssetHistory());
    }
  }, [isLoggedIn]);

  const feedItems = useMemo(() => {
    const fromAssets: FeedCardItem[] = assets.slice(0, 6).map((a) => ({
      kind: "asset" as const,
      id: a.id,
      title: a.prompt || a.model || "我的作品",
      href: "/asset",
      aspect: 1,
      assetUrl: a.url,
      assetType: a.type === "video" ? "video" : "image",
    }));

    const worksSource = apiWorks;
    const works: FeedCardItem[] = worksSource.map((w) => {
      const wRatio =
        w.params?.width && w.params?.height ? w.params.width / w.params.height : 1;
      const aspect = Number.isFinite(wRatio) && wRatio > 0 ? wRatio : 1;
      return {
        kind: "work" as const,
        id: w.id,
        title: w.title,
        href: `/inspiration/${w.id}`,
        aspect,
        categoryKey: w.categoryKey,
        author: w.author,
        authorId: w.authorId,
      };
    });

    return fromAssets.length > 0 ? [...fromAssets, ...works] : works;
  }, [apiWorks, assets]);

  const filtered = useMemo(() => {
    const matched = filterFeedItems(feedItems, { tab, chip, search });
    return sortFeedItems(matched, sort, {
      recommend: t.home.sortRecommend,
      newest: t.home.sortNew,
      hottest: t.home.sortHot,
    });
  }, [feedItems, tab, chip, search, sort, t.home.sortHot, t.home.sortNew, t.home.sortRecommend]);

  const { visibleItems, sentinelRef, hasMore } = useFeedInfiniteScroll(filtered, 24);

  const showHero = tab === "featured" && chip === "全部" && !search.trim() && !browseMode;

  const resetFilters = () => {
    setTab("featured");
    setChip("全部");
    setSearch("");
    setSort(t.home.sortRecommend);
  };

  return (
    <div
      className={
        browseMode ? "studio-canvas studio-home studio-home-browse-canvas" : "studio-canvas studio-home"
      }
    >
      <div className="studio-canvas-inner">
        <div className="studio-home-hero-section">
          <StudioHomeWelcome />
          <AssetUnifiedHint />
          <StudioHomeCompose />
          <div id="studio-browse-sentinel" className="studio-browse-sentinel" aria-hidden />
        </div>

        {!browseMode && (
          <div className="studio-home-discovery">
            <StudioCategoryNav activeId={categoryId} onChange={handleCategoryChange} />
            <StudioTemplateCards categoryId={categoryId} open={categoryId !== null} />
            <StudioDiscoverTags activeChip={chip} onChipChange={setChip} />
            <StudioHomeScrollHint />
          </div>
        )}

        {!browseMode && showHero && <StudioHomeFeaturedHero />}

        <StudioHomeGenerationFeed />

        {!browseMode && (
          <StudioFeedToolbar
            tab={tab}
            onTabChange={setTab}
            chip={chip}
            onChipChange={setChip}
            search={search}
            onSearchChange={setSearch}
            sort={sort}
            sortOptions={sortOptions}
            onSortChange={setSort}
            onResetFilters={resetFilters}
          />
        )}

        {!browseMode && filtered.length > 0 && (
          <div className="studio-home-feed-preview" id="studio-home-feed">
            <div className="studio-masonry studio-masonry-immersive">
              {visibleItems.map((item) => (
                <StudioFeedCard
                  key={item.id}
                  item={item}
                  className="studio-masonry-item"
                  expandedSameStyle={expandedSameStyleId === item.id}
                  onSameStyleExpandChange={(open) =>
                    setExpandedSameStyleId(open ? item.id : null)
                  }
                />
              ))}
            </div>
            {hasMore && (
              <div ref={sentinelRef} className="flex flex-col items-center justify-center gap-2 py-8">
                <Skeleton className="h-3 w-32 rounded-sm" />
                <p className="text-[13px] text-zinc-400">{t.ui.loadMore}</p>
              </div>
            )}
          </div>
        )}

        {!browseMode && filtered.length === 0 && (
          <EmptyState
            icon={ImageIcon}
            title={t.ui.emptyFeedTitle}
            description={t.ui.emptyFeedDesc}
            actionLabel={t.ui.emptyWorksCta}
            actionHref="/ai-tool/image-generator"
            className="py-16"
          />
        )}

        {browseMode && (
          <>
            <StudioFeedToolbar
              tab={tab}
              onTabChange={setTab}
              chip={chip}
              onChipChange={setChip}
              search={search}
              onSearchChange={setSearch}
              sort={sort}
              sortOptions={sortOptions}
              onSortChange={setSort}
              onResetFilters={resetFilters}
              sticky
            />

            {showHero && <StudioHomeFeaturedHero />}

            {!apiLoaded && filtered.length === 0 ? (
              <FeedGridSkeleton count={8} />
            ) : visibleItems.length > 0 ? (
              <>
                <div className="studio-masonry studio-masonry-immersive">
                  {visibleItems.map((item) => (
                    <StudioFeedCard
                      key={item.id}
                      item={item}
                      className="studio-masonry-item"
                      expandedSameStyle={expandedSameStyleId === item.id}
                      onSameStyleExpandChange={(open) =>
                        setExpandedSameStyleId(open ? item.id : null)
                      }
                    />
                  ))}
                </div>
                {hasMore && (
                  <div ref={sentinelRef} className="flex flex-col items-center justify-center gap-2 py-8">
                    <Skeleton className="h-3 w-32 rounded-sm" />
                    <p className="text-[13px] text-zinc-400">{t.ui.loadMore}</p>
                  </div>
                )}
              </>
            ) : (
              <EmptyState
                icon={ImageIcon}
                title={t.ui.emptyFeedTitle}
                description={t.ui.emptyFeedDesc}
                actionLabel={t.ui.emptyWorksCta}
                actionHref="/ai-tool/image-generator"
                className="py-16"
              />
            )}
          </>
        )}

        <StudioSiteFooter />
      </div>
    </div>
  );
}
