"use client";

import { ThemeCover } from "@/components/brand/ThemeCover";
import { resolveModelTheme } from "@/lib/spart-themes";
import { cn } from "@/lib/utils";

interface ModelThemeCoverProps {
  modelId: string;
  label?: string;
  type?: string;
  category?: string;
  className?: string;
  showLabel?: boolean;
}

/** 模型卡片 Spart 主题封面 */
export function ModelThemeCover({
  modelId,
  label,
  type,
  category,
  className,
  showLabel,
}: ModelThemeCoverProps) {
  const theme = resolveModelTheme(modelId, type, category);

  return (
    <ThemeCover
      theme={theme}
      label={label}
      showLabel={showLabel}
      className={cn(className)}
    />
  );
}
