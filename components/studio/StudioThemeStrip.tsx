"use client";

import { HOME_QUICK_THEMES } from "@/lib/spart-themes";
import { requestComposeFocus } from "@/lib/compose-modes";
import { cn } from "@/lib/utils";

/** d.design 式主题快捷条 — 点击填入 prompt 并聚焦创作框 */
export function StudioThemeStrip({
  className,
  onPick,
}: {
  className?: string;
  onPick?: (prompt: string) => void;
}) {
  return (
    <div className={cn("studio-theme-row", className)} role="list" aria-label="创作主题">
      {HOME_QUICK_THEMES.map((theme) => (
        <button
          key={theme.id}
          type="button"
          role="listitem"
          className="studio-theme-chip"
          onClick={() => {
            onPick?.(theme.chipPrompt);
            requestComposeFocus("image", theme.chipPrompt);
          }}
        >
          {theme.label}
        </button>
      ))}
    </div>
  );
}
