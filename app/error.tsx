"use client";

import { useEffect } from "react";

const CHUNK_RE =
  /Loading chunk|ChunkLoadError|Failed to fetch dynamically imported module|Importing a module script failed/i;

const RETRY_KEY = "spart_chunk_retry";

function hardReload() {
  sessionStorage.removeItem(RETRY_KEY);
  const url = new URL(window.location.href);
  url.searchParams.set("_cb", String(Date.now()));
  window.location.replace(url.toString());
}

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isChunk = CHUNK_RE.test(error.message || "");

  useEffect(() => {
    console.error(error);
    if (!isChunk) return;

    const tries = Number(sessionStorage.getItem(RETRY_KEY) || "0");
    if (tries >= 3) return;

    sessionStorage.setItem(RETRY_KEY, String(tries + 1));
    const url = new URL(window.location.href);
    url.searchParams.set("_cb", String(Date.now()));
    window.location.replace(url.toString());
  }, [error, isChunk]);

  const tries = typeof window !== "undefined" ? Number(sessionStorage.getItem(RETRY_KEY) || "0") : 0;

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center px-6 text-center">
      <p className="text-lg font-semibold text-ink">
        {isChunk ? "页面资源已更新" : "页面加载异常"}
      </p>
      <p className="mt-2 max-w-md text-sm text-slate-500">
        {isChunk
          ? tries >= 3
            ? "自动刷新未完全生效。请点击下方按钮，或按 Ctrl+Shift+R 硬刷新清除浏览器缓存。"
            : "部署后浏览器可能仍缓存旧版 JS，正在尝试刷新…"
          : "请刷新重试。若刚完成系统更新，请使用 Ctrl+Shift+R 硬刷新清除缓存。"}
      </p>
      <button
        type="button"
        className="btn-primary mt-6 px-6 py-2.5 text-[13px]"
        onClick={() => {
          if (isChunk) {
            hardReload();
            return;
          }
          reset();
        }}
      >
        {isChunk ? "刷新页面" : "重试"}
      </button>
    </div>
  );
}
