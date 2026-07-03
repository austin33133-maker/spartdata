"use client";

import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { ShowcaseMedia } from "@/components/platform/ShowcaseMedia";
import { HOME_QUICK_ACTIONS, type HomeCategoryId } from "@/lib/spart-themes";
import { cn } from "@/lib/utils";

/** Spart Luxe 分类导航 — 品牌 / 电商 / 海报 / 音乐 */
export function StudioCategoryNav({
  activeId,
  onChange,
}: {
  activeId: HomeCategoryId | null;
  onChange: (id: HomeCategoryId) => void;
}) {
  return (
    <div className="studio-dd-category-nav" role="tablist" aria-label="创作分类">
      {HOME_QUICK_ACTIONS.map((cat) => {
        const active = cat.id === activeId;
        return (
          <button
            key={cat.id}
            type="button"
            role="tab"
            aria-selected={active}
            className={cn("studio-dd-category-pill", active && "studio-dd-category-pill-active")}
            onClick={() => onChange(cat.id)}
          >
            <span className={cn("studio-dd-category-thumb bg-gradient-to-br", cat.tone)}>
              <ShowcaseMedia
                seed={cat.seed}
                alt={cat.label}
                fill
                hoverScale={false}
                autoplayVideo={false}
              />
            </span>
            <span className="studio-dd-category-label">
              {cat.label}
              <ChevronRight className="h-3.5 w-3.5 opacity-70" />
            </span>
            {active && <span className="studio-dd-category-arrow" aria-hidden />}
          </button>
        );
      })}
    </div>
  );
}

/** Controlled wrapper with internal state fallback */
export function StudioCategoryNavControlled({
  onChange,
}: {
  onChange?: (id: HomeCategoryId) => void;
}) {
  const [activeId, setActiveId] = useState<HomeCategoryId>("brand");
  return (
    <StudioCategoryNav
      activeId={activeId}
      onChange={(id) => {
        setActiveId(id);
        onChange?.(id);
      }}
    />
  );
}
