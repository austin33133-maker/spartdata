"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { resolveTurnstileSiteKey, turnstileConfigured } from "@/lib/turnstile-config";

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: (errorCode?: string) => void;
          theme?: "light" | "dark" | "auto";
          retry?: "auto" | "never";
          appearance?: "always" | "execute" | "interaction-only";
          action?: string;
          "response-field-name"?: string;
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId: string) => void;
      getResponse?: (widgetId?: string) => string | undefined;
      ready?: (cb: () => void) => void;
    };
    __spartTurnstileLoad?: Promise<void>;
  }
}

interface TurnstileWidgetProps {
  /** Remount widget when this value changes (e.g. modal reopen). */
  resetKey?: string;
  onToken: (token: string | undefined) => void;
  onLoadingChange?: (loading: boolean) => void;
  /** False when Turnstile is not configured — parent should not block submit. */
  onActiveChange?: (active: boolean) => void;
}

function turnstileErrorMessage(code: string | undefined, hostname: string): string {
  if (hostname === "spartdata.com" || hostname === "spartdata.ai") {
    return "请使用 https://www.spartdata.com 注册（裸域名 spartdata.com 人机验证未授权，正在为您跳转…）";
  }
  switch (code) {
    case "60010":
    case "600010":
      return "人机验证失败（60010）。请改用 https://www.spartdata.com 访问，或关闭广告拦截/换无痕窗口重试。";
    case "110200":
      return `域名未授权（${hostname}）。请使用 https://www.spartdata.com，或在 Cloudflare Turnstile 中添加 spartdata.com 与 www.spartdata.com。`;
    case "400020":
      return "Site Key 无效（错误 400020）。请在 Cloudflare → Turnstile → Spartdata.com → Widget Keys 点 Copy 复制 Site Key，发给我更新服务器。";
    case "110100":
    case "110110":
      return "Site Key 无效。请核对 Cloudflare Widget Keys 与服务器配置是否一致。";
    default:
      if (code) {
        return `人机验证加载失败（错误 ${code}）。请关闭广告拦截插件、换网络或无痕窗口重试。`;
      }
      return "人机验证加载失败。请关闭广告拦截插件，或稍后再试。";
  }
}

function loadTurnstileScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.turnstile) return Promise.resolve();
  if (window.__spartTurnstileLoad) return window.__spartTurnstileLoad;

  window.__spartTurnstileLoad = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      'script[src*="challenges.cloudflare.com/turnstile/v0/api.js"]'
    );
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("script error")), { once: true });
      if (window.turnstile) resolve();
      return;
    }

    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("script error"));
    document.head.appendChild(script);
  });

  return window.__spartTurnstileLoad;
}

/** Warm Turnstile script + site key config — used by TurnstilePreload on first paint. */
export async function preloadTurnstileAssets(): Promise<void> {
  if (typeof window === "undefined") return;
  if (!turnstileConfigured()) return;
  try {
    await fetch("/api/studio/auth/turnstile-config", { cache: "no-store" });
  } catch {
    /* optional prefetch */
  }
  await loadTurnstileScript();
}

/** Brief delay so modal layout is painted before Turnstile render. */
function waitForPaint(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()));
  });
}

export function turnstileEnabled(): boolean {
  return turnstileConfigured();
}

/** React state can lag behind CF widget "成功" UI — read token from DOM/API fallback. */
export function readTurnstileToken(stateToken?: string): string | undefined {
  const fromState = stateToken?.trim();
  if (fromState) return fromState;

  if (typeof document !== "undefined") {
    const field = document.querySelector<HTMLTextAreaElement | HTMLInputElement>(
      'textarea[name="cf-turnstile-response"], input[name="cf-turnstile-response"]'
    );
    const fromDom = field?.value?.trim();
    if (fromDom) return fromDom;
  }

  if (typeof window !== "undefined" && window.turnstile?.getResponse) {
    const fromApi = window.turnstile.getResponse()?.trim();
    if (fromApi) return fromApi;
  }

  return undefined;
}

export function TurnstileWidget({
  resetKey = "default",
  onToken,
  onLoadingChange,
  onActiveChange,
}: TurnstileWidgetProps) {
  const ref = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const onTokenRef = useRef(onToken);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [siteKey, setSiteKey] = useState("");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);

  useEffect(() => {
    onLoadingChange?.(loading);
  }, [loading, onLoadingChange]);

  const emit = useCallback((token: string | undefined) => {
    onTokenRef.current(token);
  }, []);

  useEffect(() => {
    emit(undefined);
    setLoading(true);
    setLoadError(null);
    setSiteKey("");
    setEnabled(false);
    onActiveChange?.(false);
    onLoadingChange?.(true);

    let cancelled = false;

    (async () => {
      try {
        const res = await fetch("/api/studio/auth/turnstile-config", { cache: "no-store" });
        const data = (await res.json()) as { enabled?: boolean; siteKey?: string };
        if (cancelled) return;
        const key = (data.siteKey?.trim() || resolveTurnstileSiteKey()).trim();
        if (!key) {
          setLoading(false);
          onLoadingChange?.(false);
          onActiveChange?.(false);
          return;
        }
        setEnabled(true);
        setSiteKey(key);
        onActiveChange?.(true);
      } catch {
        const fallback = resolveTurnstileSiteKey().trim();
        if (cancelled || !fallback) {
          setLoading(false);
          onLoadingChange?.(false);
          onActiveChange?.(false);
          return;
        }
        setEnabled(true);
        setSiteKey(fallback);
        onActiveChange?.(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [resetKey, emit, onActiveChange, onLoadingChange]);

  useEffect(() => {
    if (!siteKey) return;

    let cancelled = false;

    const mount = async () => {
      try {
        await loadTurnstileScript();
        if (cancelled || !ref.current || !window.turnstile) return;

        await waitForPaint();
        if (cancelled || !ref.current || !window.turnstile) return;

        if (widgetId.current) {
          window.turnstile.remove(widgetId.current);
          widgetId.current = null;
        }

        ref.current.innerHTML = "";

        widgetId.current = window.turnstile.render(ref.current, {
          sitekey: siteKey,
          theme: "light",
          retry: "auto",
          "response-field-name": "cf-turnstile-response",
          callback: (token) => {
            setLoading(false);
            setLoadError(null);
            emit(token?.trim() || undefined);
          },
          "expired-callback": () => {
            setLoading(true);
            emit(undefined);
          },
          "error-callback": (code) => {
            setLoading(false);
            const host = window.location.hostname;
            if (host === "spartdata.com" || host === "spartdata.ai") {
              const target = `https://www.spartdata.com${window.location.pathname}${window.location.search}${window.location.hash}`;
              window.location.replace(target);
              return;
            }
            if (code === "60010" || code === "600010") {
              setLoadError(turnstileErrorMessage(code, host));
              emit(undefined);
              return;
            }
            setLoadError(turnstileErrorMessage(code, host));
            emit(undefined);
          },
        });
      } catch {
        if (!cancelled) {
          setLoading(false);
          setLoadError("无法加载 Cloudflare Turnstile，请检查网络或广告拦截插件。");
          emit(undefined);
        }
      }
    };

    void mount();

    return () => {
      cancelled = true;
      if (widgetId.current && window.turnstile) {
        window.turnstile.remove(widgetId.current);
        widgetId.current = null;
      }
    };
  }, [siteKey, resetKey, emit]);

  if (!enabled && !turnstileConfigured()) return null;

  return (
    <div className="surface-panel bg-[var(--bg-muted)] px-3 py-3">
      <p className="mb-2 text-[11px] font-medium text-slate-500">人机验证</p>
      {loadError ? (
        <p className="text-[12px] leading-relaxed text-red-600">{loadError}</p>
      ) : (
        <>
          {loading && (
            <p className="mb-2 text-[12px] text-slate-400">加载人机验证…</p>
          )}
          <div ref={ref} className="min-h-[65px]" />
        </>
      )}
    </div>
  );
}
