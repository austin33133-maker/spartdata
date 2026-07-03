"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const isChunk =
    /Loading chunk|ChunkLoadError|Failed to fetch dynamically imported module/i.test(
      error.message || ""
    );

  return (
    <html lang="ja">
      <body className="flex min-h-screen flex-col items-center justify-center bg-white px-6 text-center">
        <p className="text-lg font-semibold text-slate-800">
          {isChunk ? "页面资源已更新" : "页面加载遇到问题"}
        </p>
        <p className="mt-2 max-w-md text-sm text-slate-500">
          {isChunk
            ? "通常是浏览器缓存了旧版 JS。请点下方按钮刷新，或使用 Ctrl+Shift+R 硬刷新。"
            : "请尝试刷新页面；若仍失败，清除本站缓存后重试。"}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            className="rounded-xl bg-[#ff6a00] px-5 py-2.5 text-sm font-semibold text-white"
            onClick={() => {
              if (isChunk) {
                sessionStorage.removeItem("spart_chunk_reload");
                window.location.href = `${window.location.origin}/?_cb=${Date.now()}`;
                return;
              }
              reset();
            }}
          >
            刷新页面
          </button>
          <a
            href={`https://www.spartdata.com/login?_cb=${Date.now()}`}
            className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm text-slate-600"
          >
            去登录页
          </a>
        </div>
      </body>
    </html>
  );
}
