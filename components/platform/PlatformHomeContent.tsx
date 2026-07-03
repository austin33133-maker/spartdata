"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import { ChevronDown, Filter, ImageIcon, Layers } from "lucide-react";
import { LiblibModelCardGrid } from "@/components/models/LiblibModelCard";
import { InspireCard } from "@/components/gallery/InspireCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { DemoCatalogBanner } from "./DemoCatalogBanner";
import { HeroQuickLinks } from "./HeroQuickLinks";
import { ShowcaseHero } from "./ShowcaseHero";
import { QuickModelRow } from "./QuickModelRow";
import { getModelsByTab, getWorksFiltered } from "@/lib/data";
import { useInspirationWorks } from "@/lib/use-inspiration-works";
import { useCommunityModels } from "@/lib/use-community-models";
import { getHomeTabs, getCategoryFilters, tabFromPath } from "@/lib/navigation";
import { useTranslations } from "@/lib/i18n";
import type { HomeTab } from "@/lib/types";
import { inspireKeyFromIndex } from "@/lib/categories";
import { useAuth } from "@/lib/auth-context";
import { useLiveModels } from "@/lib/use-live-models";
import { cn } from "@/lib/utils";

const MAX_VISIBLE_CATEGORIES = 5;

interface PlatformHomeContentProps {
  tab?: HomeTab;
  searchQuery?: string;
}

export function PlatformHomeContent({
  tab: tabProp,
  searchQuery = "",
}: PlatformHomeContentProps) {
  const pathname = usePathname();
  const { t } = useTranslations();
  const { user, isLoggedIn } = useAuth();
  const { source: modelSource } = useLiveModels(user?.apiKey);
  const { works: inspirationWorks } = useInspirationWorks();
  const { models: communityModels } = useCommunityModels();
  const activeTab = tabProp ?? tabFromPath(pathname);
  const homeTabs = getHomeTabs(t);
  const categoryMap = getCategoryFilters(t);
  const categories = categoryMap[activeTab];
  const [categoryIndex, setCategoryIndex] = useState(0);
  const category = categories[categoryIndex] ?? categories[0];
  const inspireCategoryKey = activeTab === "inspire" ? inspireKeyFromIndex(categoryIndex) : undefined;
  const [sort, setSort] = useState<string>(t.home.sortRecommend);
  const [showAllCategories, setShowAllCategories] = useState(false);

  const visibleCategories = showAllCategories
    ? categories
    : categories.slice(0, MAX_VISIBLE_CATEGORIES);
  const hasMoreCategories = categories.length > MAX_VISIBLE_CATEGORIES;

  const modelItems = useMemo(() => {
    let items = getModelsByTab(activeTab);

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      items = items.filter(
        (m) =>
          m.name.toLowerCase().includes(q) ||
          m.author.toLowerCase().includes(q) ||
          m.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    }

    if (category !== categories[0]) {
      items = items.filter(
        (m) =>
          m.tags.some((tag) => tag.includes(category)) ||
          m.baseModel.includes(category) ||
          m.description.includes(category)
      );
    }

    if (sort === t.home.sortNew) items = [...items].reverse();
    if (sort === t.home.sortHot)
      items = [...items].sort((a, b) => b.downloads - a.downloads);

    if (communityModels.length > 0 && (activeTab === "models" || activeTab === "workflows")) {
      const ugc = communityModels.filter((m) =>
        activeTab === "workflows"
          ? m.type === "workflow" || m.type === "ai-app"
          : m.type === "lora" || m.type === "checkpoint"
      );
      items = [...ugc, ...items];
    }

    return items;
  }, [activeTab, category, categories, communityModels, searchQuery, sort, t.home.sortHot, t.home.sortNew]);

  const workItems = useMemo(
    () =>
      getWorksFiltered({
        items: inspirationWorks,
        category,
        categoryKey: inspireCategoryKey,
        searchQuery,
        sort,
        sortRecommend: t.home.sortRecommend,
        sortNew: t.home.sortNew,
        sortHot: t.home.sortHot,
        allLabel: categories[0],
      }),
    [category, categories, inspireCategoryKey, inspirationWorks, searchQuery, sort, t.home.sortHot, t.home.sortNew, t.home.sortRecommend]
  );

  const showInspireGrid = activeTab === "inspire";
  const showGuestExtras = !isLoggedIn;

  return (
    <div className="px-4 pb-8 pt-16 md:px-6">
      <ShowcaseHero />
      <HeroQuickLinks />
      {showGuestExtras && <QuickModelRow />}
      <DemoCatalogBanner usingLiveModels={modelSource === "api" && !!user?.apiKey} />

      <section className="mt-8 md:mt-10">
        <div className="flex gap-6 border-b border-[var(--border)] md:gap-8">
          {homeTabs.map((tab) => (
            <Link
              key={tab.id}
              href={tab.href}
              className={cn(
                "tab-underline",
                activeTab === tab.id ? "tab-underline-active text-ink" : "text-slate-500 hover:text-ink-700"
              )}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        <div className="flex items-start gap-4 py-5 md:py-6">
          <div className="hide-scrollbar flex flex-1 gap-2 overflow-x-auto pb-1">
            {visibleCategories.map((cat) => {
              const idx = categories.indexOf(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryIndex(idx)}
                  className={category === cat ? "chip-active" : "chip"}
                >
                  {cat}
                </button>
              );
            })}
            {hasMoreCategories && !showAllCategories && (
              <button
                type="button"
                onClick={() => setShowAllCategories(true)}
                className="chip text-slate-500"
              >
                +{categories.length - MAX_VISIBLE_CATEGORIES}
              </button>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <div className="relative">
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="btn-secondary h-9 min-h-[36px] appearance-none py-0 pl-4 pr-8 text-[12px]"
              >
                <option>{t.home.sortRecommend}</option>
                <option>{t.home.sortNew}</option>
                <option>{t.home.sortHot}</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            </div>
            <button type="button" className="btn-secondary h-9 min-h-[36px] gap-1.5 px-3.5 text-[12px]">
              <Filter className="h-3.5 w-3.5" />
              {t.home.filter}
            </button>
          </div>
        </div>

        <div className="pb-12">
          {showInspireGrid ? (
            workItems.length > 0 ? (
              <div className="masonry-grid">
                {workItems.map((work) => (
                  <InspireCard key={work.id} work={work} />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={ImageIcon}
                title={t.home.empty}
                description="发布作品到灵感广场，或调整筛选条件。"
                actionLabel="去发布"
                actionHref="/publish"
              />
            )
          ) : modelItems.length > 0 ? (
            <LiblibModelCardGrid models={modelItems} />
          ) : (
            <EmptyState
              icon={Layers}
              title={t.home.empty}
              description="浏览模型广场或发布你的 LoRA / 工作流。"
              actionLabel="发布模型"
              actionHref="/publish"
            />
          )}
        </div>
      </section>
    </div>
  );
}
