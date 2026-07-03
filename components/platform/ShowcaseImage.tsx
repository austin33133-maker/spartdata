"use client";

import { ShowcaseMedia } from "./ShowcaseMedia";

interface ShowcaseImageProps {
  seed: string;
  alt: string;
  className?: string;
  fill?: boolean;
  categoryKey?: string;
  showLabel?: boolean;
}

/** @deprecated 使用 ShowcaseMedia — 保留兼容导出 */
export function ShowcaseImage(props: ShowcaseImageProps) {
  return <ShowcaseMedia {...props} />;
}
