"use client";

import { useCallback, useEffect, useState } from "react";
import { Copy, Check, RefreshCw, KeyRound, ExternalLink } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { openAuthModal } from "@/lib/auth-modal-context";
import { billingTokenUrl, billingTopupUrl } from "@/lib/billing-routes";
import { SITE } from "@/lib/data";

function maskKey(key: string) {
  if (key.length <= 12) return "••••••••";
  return `${key.slice(0, 7)}••••••••${key.slice(-4)}`;
}

export function ApiKeyPanel({ className = "" }: { className?: string }) {
  const { user, isLoggedIn, loading, refreshApiKey } = useAuth();
  const [apiKey, setApiKeyLocal] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [connected, setConnected] = useState<boolean | null>(null);
  const [error, setError] = useState("");

  const loadKey = useCallback(async () => {
    setBusy(true);
    setError("");
    try {
      const fromSession = user?.apiKey;
      const key = fromSession || (await refreshApiKey());
      setApiKeyLocal(key);
      if (key) {
        fetch("/api/studio/models", { credentials: "include", cache: "no-store" })
          .then((res) => setConnected(res.ok))
          .catch(() => setConnected(false));
      } else {
        setConnected(null);
        setError("未能获取 API Key，请稍后重试或前往控制台创建");
      }
    } catch {
      setError("获取失败，请重新登录后再试");
    } finally {
      setBusy(false);
    }
  }, [refreshApiKey, user?.apiKey]);

  useEffect(() => {
    if (loading || !isLoggedIn) return;
    void loadKey();
  }, [isLoggedIn, loading, loadKey]);

  const copyKey = async () => {
    if (!apiKey) return;
    await navigator.clipboard.writeText(apiKey);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className={`rounded-2xl border border-white/20 bg-white/10 p-6 ${className}`}>
        <p className="text-sm text-white/70">加载账户信息…</p>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className={`rounded-2xl border border-white/20 bg-white/10 p-6 ${className}`}>
        <div className="flex items-start gap-3">
          <KeyRound className="mt-0.5 h-5 w-5 text-white/80" />
          <div>
            <p className="font-semibold text-white">登录后查看你的 API Key</p>
            <p className="mt-1 text-sm text-white/70">
              一个 Key 可用于图像 / 视频 / 对话 API，OpenAI SDK 直接兼容
            </p>
            <button
              type="button"
              onClick={() => openAuthModal("login")}
              className="mt-4 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-gray-900 hover:bg-gray-100"
            >
              登录 / 注册
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      id="api-key"
      className={`rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-sm ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-white">
            <KeyRound className="h-4 w-4" />
            你的 API Key
          </p>
          <p className="mt-1 text-xs text-white/65">
            账户：{user?.username || user?.email || "已登录"} · 余额 {user?.quota ?? user?.credits ?? 0} pt
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => void loadKey()}
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/30 px-3 py-1.5 text-xs text-white hover:bg-white/10 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${busy ? "animate-spin" : ""}`} />
            刷新
          </button>
          <a
            href={billingTokenUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/30 px-3 py-1.5 text-xs text-white hover:bg-white/10"
          >
            控制台
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
          <a
            href={billingTopupUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/30 px-3 py-1.5 text-xs text-white hover:bg-white/10"
          >
            充值
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      <div className="mt-4 rounded-xl bg-black/30 p-4">
        <p className="text-[11px] font-medium uppercase tracking-wide text-white/50">Base URL</p>
        <code className="mt-1 block break-all text-sm text-emerald-300">{SITE.apiBase}</code>
      </div>

      <div className="mt-3 rounded-xl bg-black/30 p-4">
        <p className="text-[11px] font-medium uppercase tracking-wide text-white/50">Authorization</p>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <code className="min-w-0 flex-1 break-all font-mono text-sm text-emerald-300">
            {apiKey ? (revealed ? apiKey : maskKey(apiKey)) : busy ? "获取中…" : "—"}
          </code>
          {apiKey && (
            <>
              <button
                type="button"
                onClick={() => setRevealed((v) => !v)}
                className="rounded-lg border border-white/25 px-3 py-1 text-xs text-white hover:bg-white/10"
              >
                {revealed ? "隐藏" : "显示"}
              </button>
              <button
                type="button"
                onClick={() => void copyKey()}
                className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-gray-900 hover:bg-gray-100"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? "已复制" : "复制 Key"}
              </button>
            </>
          )}
        </div>
        {connected === true && (
          <p className="mt-2 text-xs text-emerald-400">✓ 已连通 Gateway，可直接调用 /v1</p>
        )}
        {connected === false && (
          <p className="mt-2 text-xs text-amber-300">Key 已获取，Gateway 连通检测失败，请刷新或联系支持</p>
        )}
        {error && <p className="mt-2 text-xs text-rose-300">{error}</p>}
      </div>

      <pre className="mt-4 overflow-x-auto rounded-xl bg-black/40 p-4 text-xs text-white/80">{`curl ${SITE.apiBase}/models \\
  -H "Authorization: Bearer YOUR_API_KEY"`}</pre>
    </div>
  );
}
