"use client";

import { Pencil } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslations } from "@/lib/i18n";

/** 一键同款 — 主题 chip 条（底部创作坞 / 首屏 compose 共用） */
export function SameStyleThemeBar({
  chips,
  activeChip,
  onSelectChip,
  onCustomTheme,
  className,
}: {
  chips: string[];
  activeChip: string | null;
  onSelectChip: (chip: string) => void;
  onCustomTheme?: () => void;
  className?: string;
}) {
  const { t } = useTranslations();

  return (
    <div className={cn("studio-same-style-theme-bar", className)}>
      <span className="studio-feed-same-style-theme-label shrink-0">{t.inspire.themeSwitch}</span>
      <div className="studio-feed-chips flex min-w-0 flex-1 flex-wrap gap-2">
        {chips.map((chip) => (
          <button
            key={chip}
            type="button"
            className={cn("studio-feed-chip", activeChip === chip && "studio-feed-chip-active")}
            onClick={() => onSelectChip(chip)}
          >
            {chip}
          </button>
        ))}
        {onCustomTheme && (
          <button
            type="button"
            className="studio-feed-chip inline-flex items-center gap-1"
            onClick={onCustomTheme}
          >
            <Pencil className="h-3 w-3" />
            {t.inspire.customTheme}
          </button>
        )}
      </div>
    </div>
  );
}
