import { cn } from "@/lib/utils";
import type { CSSProperties } from "react";

interface SkeletonProps {
  className?: string;
  style?: CSSProperties;
}

/** Shimmer placeholder — replaces spinners on list/grid pages. */
export function Skeleton({ className, style }: SkeletonProps) {
  return <div className={cn("skeleton-shimmer", className)} style={style} aria-hidden="true" />;
}

export function SkeletonText({ lines = 3, className }: { lines?: number; className?: string }) {
  return (
    <div className={cn("space-y-2", className)} aria-hidden="true">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={cn("h-3 rounded-sm", i === lines - 1 ? "w-2/3" : "w-full")}
        />
      ))}
    </div>
  );
}

/** Masonry-style feed skeleton — fixed aspect to avoid CLS. */
export function FeedGridSkeleton({ count = 6 }: { count?: number }) {
  const aspects = [1, 0.75, 1.2, 1, 0.85, 1.1];
  return (
    <div
      className="studio-feed-masonry grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4"
      aria-busy="true"
      aria-label="読み込み中"
    >
      {Array.from({ length: count }).map((_, i) => (
        <Skeleton
          key={i}
          className="w-full rounded-md"
          style={{ aspectRatio: aspects[i % aspects.length] }}
        />
      ))}
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="studio-canvas px-4 py-8 md:px-8" aria-busy="true" aria-label="読み込み中">
      <Skeleton className="mx-auto mb-8 h-8 w-48 max-w-full rounded-sm" />
      <Skeleton className="mx-auto mb-10 h-[132px] w-full max-w-[920px] rounded-lg" />
      <FeedGridSkeleton count={8} />
    </div>
  );
}
