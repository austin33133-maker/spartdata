"use client";

import { HOME_FILTER_CHIPS } from "@/lib/spart-themes";
import { useStudioBrowseContext } from "@/lib/studio-browse-context";
import { cn } from "@/lib/utils";

/** d.design 式底部发现标签 — 点击筛选信息流 */
export function StudioDiscoverTags({
  activeChip,
  onChipChange,
}: {
  activeChip: string;
  onChipChange: (chip: string) => void;
}) {
  const browse = useStudioBrowseContext();

  const openFeed = (chip: string) => {
    onChipChange(chip);
    browse?.enterBrowseMode();
    window.setTimeout(() => {
      document.getElementById("studio-home-feed")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, chip === "全部" ? 280 : 420);
  };

  return (
    <div className="studio-dd-discover-row" role="list" aria-label="发现标签">
      {HOME_FILTER_CHIPS.map((chip) => (
        <button
          key={chip}
          type="button"
          role="listitem"
          className={cn("studio-dd-discover-tag", activeChip === chip && "studio-dd-discover-tag-active")}
          onClick={() => openFeed(chip)}
        >
          {chip}
        </button>
      ))}
    </div>
  );
}
