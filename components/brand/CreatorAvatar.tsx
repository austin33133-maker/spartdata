"use client";

import Link from "next/link";
import { Crown } from "lucide-react";
import { SpartPotato } from "./SpartPotato";
import { cn } from "@/lib/utils";
import { getShowcaseEntryById } from "@/lib/showcase";

/** 创作者头像 — 默认品牌吉祥物 */
export function CreatorAvatar({
  authorId,
  name,
  workId,
  size = "sm",
  showVip,
  className,
}: {
  authorId: string;
  name: string;
  workId?: string;
  size?: "xs" | "sm" | "md";
  showVip?: boolean;
  className?: string;
}) {
  const entry = workId ? getShowcaseEntryById(workId) : undefined;
  const isFeatured = showVip ?? entry?.featured === true;
  const href = `/userpage/${encodeURIComponent(authorId)}`;

  return (
    <Link
      href={href}
      className={cn(
        "group/creator inline-flex min-w-0 items-center gap-2 transition hover:opacity-90",
        className
      )}
      title={`查看 ${name} 的作品`}
    >
      <span className="relative shrink-0">
        <SpartPotato size={size} />
        {isFeatured && (
          <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-amber-400 ring-2 ring-white">
            <Crown className="h-2.5 w-2.5 text-white" />
          </span>
        )}
      </span>
      <span className="truncate text-[12px] font-medium text-ink group-hover/creator:text-hermes">
        {name}
      </span>
    </Link>
  );
}
