"use client";

import { useEffect } from "react";

const APEX_TO_WWW: Record<string, string> = {
  "spartdata.com": "www.spartdata.com",
  "spartdata.ai": "www.spartdata.ai",
};

/** Client fallback: apex POST /api/* gets nginx 301 → browser shows "Failed to fetch". */
export function CanonicalHostRedirect() {
  useEffect(() => {
    const www = APEX_TO_WWW[window.location.hostname];
    if (!www) return;
    const target = `https://${www}${window.location.pathname}${window.location.search}${window.location.hash}`;
    window.location.replace(target);
  }, []);

  const www = typeof window !== "undefined" ? APEX_TO_WWW[window.location.hostname] : undefined;
  if (www) {
    return (
      <div className="fixed inset-x-0 top-0 z-[9999] bg-amber-500 px-4 py-2 text-center text-sm font-medium text-white">
        正在跳转到 https://{www} …
      </div>
    );
  }

  return null;
}
