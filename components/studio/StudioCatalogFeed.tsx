"use client";

import { useMemo, useState } from "react";
import { Filter, Layers } from "lucide-react";
import { LiblibModelCardGrid } from "@/components/models/LiblibModelCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { getModelsByTab } from "@/lib/data";
import { useCommunityModels } from "@/lib/use-community-models";
import { getCategoryFilters } from "@/lib/navigation";
import { useTranslations } from "@/lib/i18n";
import type { HomeTab } from "@/lib/types";
import { useAuth } from "@/lib/auth-context";
import { useLiveModels } from "@/lib/use-live-models";

const TAB_TITLES: Record<Exclude<HomeTab, "inspire">, string> = {
  models: "模型广场",
  workflows: "工作流",
  "video-effects": "视频特效",
};

/** 模型 / 工作流 / 特效 — 纯网格，无旧版 Hero */
export function StudioCatalogFeed({
  tab,
  searchQuery = "",
}: {
  tab: Exclude<HomeTab, "inspire">;
  searchQuery?: string;
}) {
  const { t } = useTranslations();
  const { user } = useAuth();
  const { source: modelSource } = useLiveModels(user?.apiKey);
  const { models: communityModels } = useCommunityModels();
  const categories = getCategoryFilters(t)[tab];
  const [categoryIndex, setCategoryIndex] = useState(0);
  const [sort, setSort] = useState(t.home.sortRecommend);

  const category = categories[categoryIndex] ?? categories[0];

  const modelItems = useMemo(() => {
    let items = getModelsByTab(tab);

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

    if (communityModels.length > 0 && (tab === "models" || tab === "workflows")) {
      const ugc = communityModels.filter((m) =>
        tab === "workflows"
          ? m.type === "workflow" || m.type === "ai-app"
          : m.type === "lora" || m.type === "checkpoint"
      );
      items = [...ugc, ...items];
    }

    return items;
  }, [
    tab,
    category,
    categories,
    communityModels,
    searchQuery,
    sort,
    t.home.sortHot,
    t.home.sortNew,
  ]);

  return (
    <div className="studio-canvas">
      <div className="studio-canvas-inner">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-[18px] font-semibold text-ink">{TAB_TITLES[tab]}</h1>
            {modelSource === "api" && user?.apiKey && (
              <p className="mt-0.5 text-[12px] text-slate-400">已连接 API 模型源</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-9 rounded-[8px] border border-[#e8e8e8] bg-white px-3 text-[12px]"
            >
              <option>{t.home.sortRecommend}</option>
              <option>{t.home.sortNew}</option>
              <option>{t.home.sortHot}</option>
            </select>
            <button type="button" className="studio-chip">
              <Filter className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          {categories.slice(0, 10).map((cat, idx) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryIndex(idx)}
              className={cat === category ? "studio-chip studio-chip-active" : "studio-chip"}
            >
              {cat}
            </button>
          ))}
        </div>

        {modelItems.length > 0 ? (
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
    </div>
  );
}
