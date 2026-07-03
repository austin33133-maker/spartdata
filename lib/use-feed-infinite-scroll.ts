"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const SHOW_ALL_THRESHOLD = 120;

/** 瀑布流分批渲染 — d.design / Kling 式无限浏览 */
export function useFeedInfiniteScroll<T extends { id?: string }>(
  items: T[],
  pageSize = 24
) {
  const showAll = items.length > 0 && items.length <= SHOW_ALL_THRESHOLD;
  const [visibleCount, setVisibleCount] = useState(showAll ? items.length : pageSize);
  const sentinelRef = useRef<HTMLDivElement>(null);
  const itemsKey = useMemo(() => {
    if (items.length === 0) return "0";
    const first = items[0]?.id ?? "0";
    const last = items[items.length - 1]?.id ?? "0";
    return `${items.length}:${first}:${last}`;
  }, [items]);

  useEffect(() => {
    setVisibleCount(showAll ? items.length : pageSize);
  }, [itemsKey, pageSize, showAll, items.length]);

  useEffect(() => {
    if (showAll || visibleCount >= items.length) return;

    const node = sentinelRef.current;
    if (!node) return;

    const scrollRoot = document.querySelector(".studio-content");
    const root = scrollRoot instanceof Element ? scrollRoot : null;

    const loadMore = () => {
      setVisibleCount((count) => Math.min(count + pageSize, items.length));
    };

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          loadMore();
        }
      },
      { root, rootMargin: "480px", threshold: 0 }
    );

    observer.observe(node);

    // If sentinel is already on screen, keep loading until it scrolls away.
    const pump = () => {
      if (!node.isConnected) return;
      const rootBottom = root ? root.getBoundingClientRect().bottom : window.innerHeight;
      if (node.getBoundingClientRect().top <= rootBottom + 480) {
        loadMore();
        requestAnimationFrame(pump);
      }
    };
    const raf = requestAnimationFrame(pump);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [items.length, pageSize, showAll, visibleCount]);

  return {
    visibleItems: items.slice(0, visibleCount),
    sentinelRef,
    hasMore: !showAll && visibleCount < items.length,
    loadingMore: !showAll && visibleCount < items.length,
  };
}
