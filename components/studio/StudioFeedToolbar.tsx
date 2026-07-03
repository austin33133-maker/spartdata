"use client";

import { useState } from "react";
import { ChevronDown, Filter, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { HOME_FEED_TABS, type HomeFeedTabId } from "@/lib/spart-themes";

interface StudioFeedToolbarProps {
  tab: HomeFeedTabId;
  onTabChange: (tab: HomeFeedTabId) => void;
  chip: string;
  onChipChange: (chip: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  sort?: string;
  sortOptions?: string[];
  onSortChange?: (sort: string) => void;
  onResetFilters?: () => void;
  sticky?: boolean;
}

/** d.design 式 Tab + 排序；标签筛选由 StudioDiscoverTags 负责 */
export function StudioFeedToolbar({
  tab,
  onTabChange,
  search,
  onSearchChange,
  sort,
  sortOptions = [],
  onSortChange,
  onResetFilters,
  sticky = false,
}: StudioFeedToolbarProps) {
  const [searchOpen, setSearchOpen] = useState(Boolean(search.trim()));

  const cycleSort = () => {
    if (!onSortChange || sortOptions.length === 0) return;
    const idx = sortOptions.indexOf(sort ?? sortOptions[0]);
    onSortChange(sortOptions[(idx + 1) % sortOptions.length]);
  };

  return (
    <div className={cn("studio-feed-toolbar", sticky && "studio-feed-toolbar-sticky")} id="studio-home-feed-toolbar">
      <div className="studio-feed-tabs-row">
        <div className="studio-feed-tabs">
          {HOME_FEED_TABS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={cn("studio-feed-tab", tab === item.id && "studio-feed-tab-active")}
              onClick={() => onTabChange(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button type="button" className="studio-feed-sort" onClick={cycleSort}>
            {sort ?? "推荐"}
            <ChevronDown className="h-3.5 w-3.5 opacity-50" />
          </button>
          <button
            type="button"
            className={cn("studio-feed-sort", searchOpen && "border-hermes/30 text-hermes")}
            onClick={() => setSearchOpen((v) => !v)}
            aria-expanded={searchOpen}
          >
            <Filter className="h-3.5 w-3.5" />
            筛选
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="studio-feed-search">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="搜索内容"
            className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-slate-400"
          />
          {search && (
            <button
              type="button"
              className="rounded-full p-1 text-slate-400 hover:bg-[#f5f6f8] hover:text-ink"
              onClick={() => onSearchChange("")}
              aria-label="清空搜索"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          {onResetFilters && (
            <button type="button" className="text-[12px] text-hermes hover:underline" onClick={onResetFilters}>
              重置
            </button>
          )}
        </div>
      )}
    </div>
  );
}