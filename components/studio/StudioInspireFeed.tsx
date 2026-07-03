"use client";

import { useEffect, useMemo, useState } from "react";
import { ImageIcon, Loader2 } from "lucide-react";
import { StudioFeedCard, type FeedCardItem } from "@/components/studio/StudioFeedCard";
import { StudioFeedToolbar } from "@/components/studio/StudioFeedToolbar";
import { StudioThemeStrip } from "@/components/studio/StudioThemeStrip";
import { EmptyState } from "@/components/ui/EmptyState";
import { useInspirationWorks } from "@/lib/use-inspiration-works";
import { useFeedInfiniteScroll } from "@/lib/use-feed-infinite-scroll";
import { filterFeedItems, sortFeedItems } from "@/lib/feed-filter";
import { useTranslations } from "@/lib/i18n";
import type { HomeFeedTabId } from "@/lib/spart-themes";

/** 灵感页 — d.design / Kling 式瀑布流 + 无限加载 */
export function StudioInspireFeed({ searchQuery = "" }: { searchQuery?: string }) {
  const { t } = useTranslations();
  const { works: inspirationWorks, loaded } = useInspirationWorks();
  const [tab, setTab] = useState<HomeFeedTabId>("featured");
  const [chip, setChip] = useState("全部");
  const [search, setSearch] = useState(searchQuery);
  const [sort, setSort] = useState(t.home.sortRecommend);

  const sortOptions = [t.home.sortRecommend, t.home.sortNew, t.home.sortHot];

  useEffect(() => {
    if (searchQuery) setSearch(searchQuery);
  }, [searchQuery]);

  const feedItems: FeedCardItem[] = useMemo(
    () =>
      inspirationWorks.map((w) => ({
        kind: "work",
        id: w.id,
        title: w.title,
        href: `/inspiration/${w.id}`,
        aspect: w.params.width / w.params.height,
        categoryKey: w.categoryKey,
        author: w.author,
        authorId: w.authorId,
      })),
    [inspirationWorks]
  );

  const filtered = useMemo(() => {
    const matched = filterFeedItems(feedItems, { tab, chip, search });
    return sortFeedItems(matched, sort, {
      recommend: t.home.sortRecommend,
      newest: t.home.sortNew,
      hottest: t.home.sortHot,
    });
  }, [feedItems, tab, chip, search, sort, t.home.sortHot, t.home.sortNew, t.home.sortRecommend]);

  const { visibleItems, sentinelRef, hasMore } = useFeedInfiniteScroll(filtered, 16);

  const resetFilters = () => {
    setTab("featured");
    setChip("全部");
    setSearch("");
    setSort(t.home.sortRecommend);
  };

  return (
    <div className="studio-canvas studio-home studio-home-browse-canvas">
      <div className="studio-canvas-inner">
        <div className="mb-4">
          <h1 className="text-[20px] font-semibold text-ink">灵感广场</h1>
          <p className="mt-1 text-[13px] text-slate-500">浏览精选案例，一键同款创作</p>
        </div>

        <StudioThemeStrip className="mb-3 mt-0 justify-start" />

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

        {!loaded ? (
          <div className="flex items-center justify-center py-20 text-slate-400">
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            加载灵感库…
          </div>
        ) : visibleItems.length > 0 ? (
          <>
            <div className="studio-masonry studio-masonry-immersive pb-4">
              {visibleItems.map((item) => (
                <StudioFeedCard key={item.id} item={item} className="studio-masonry-item" />
              ))}
            </div>
            {hasMore && (
              <div ref={sentinelRef} className="flex items-center justify-center py-8 text-[13px] text-slate-400">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                加载更多…
              </div>
            )}
          </>
        ) : (
          <EmptyState
            icon={ImageIcon}
            title={t.home.empty}
            description="调整筛选或去发布作品"
            actionLabel="去发布"
            actionHref="/publish"
          />
        )}
      </div>
    </div>
  );
}
