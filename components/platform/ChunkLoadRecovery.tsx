"use client";

import { useEffect } from "react";

const RETRY_KEY = "spart_chunk_retry";
const CHUNK_RE =
  /Loading chunk|ChunkLoadError|Failed to fetch dynamically imported module|Importing a module script failed/i;

function reloadForChunk() {
  const tries = Number(sessionStorage.getItem(RETRY_KEY) || "0");
  if (tries >= 3) return;
  sessionStorage.setItem(RETRY_KEY, String(tries + 1));
  const url = new URL(window.location.href);
  url.searchParams.set("_cb", String(Date.now()));
  window.location.replace(url.toString());
}

/** After deploy, stale cached JS + fresh HTML → reload with cache bust (max 3 tries). */
export function ChunkLoadRecovery() {
  useEffect(() => {
    const onError = (event: ErrorEvent) => {
      if (!CHUNK_RE.test(String(event.message || ""))) return;
      reloadForChunk();
    };

    const onRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      const msg =
        reason instanceof Error
          ? reason.message
          : typeof reason === "string"
            ? reason
            : "";
      if (!CHUNK_RE.test(msg)) return;
      reloadForChunk();
    };

    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  useEffect(() => {
    const clear = () => {
      window.setTimeout(() => sessionStorage.removeItem(RETRY_KEY), 4000);
    };
    if (document.readyState === "complete") clear();
    else window.addEventListener("load", clear, { once: true });
    return () => window.removeEventListener("load", clear);
  }, []);

  return null;
}
