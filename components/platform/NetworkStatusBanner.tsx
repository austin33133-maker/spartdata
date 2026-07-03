"use client";

import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";

/** 弱网 / 离线提示 — 避免用户误以为「网站崩溃」 */
export function NetworkStatusBanner() {
  const [offline, setOffline] = useState(false);
  const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    const sync = () => setOffline(!navigator.onLine);
    sync();

    const onOffline = () => setOffline(true);
    const onOnline = () => {
      setOffline(false);
      setRecovering(true);
      window.setTimeout(() => setRecovering(false), 2500);
    };

    window.addEventListener("offline", onOffline);
    window.addEventListener("online", onOnline);
    return () => {
      window.removeEventListener("offline", onOffline);
      window.removeEventListener("online", onOnline);
    };
  }, []);

  if (!offline && !recovering) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-1/2 z-[9999] flex max-w-[min(92vw,420px)] -translate-x-1/2 items-center gap-2 rounded-full border border-amber-200/80 bg-amber-50 px-4 py-2 text-[13px] font-medium text-amber-900 shadow-lg"
    >
      <WifiOff className="h-4 w-4 shrink-0" />
      {offline ? "网络已断开，部分功能暂不可用" : "网络已恢复，正在同步账户…"}
    </div>
  );
}
