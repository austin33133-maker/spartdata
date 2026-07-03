"use client";

import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";

import { useTranslations } from "@/lib/i18n";
import {
  startOAuthProvider,
  type StudioOAuthProvider,
} from "@/lib/oauth-studio";

const PROVIDER_STYLES: Record<
  StudioOAuthProvider["labelKey"],
  { className: string; icon: string }
> = {
  line: { className: "bg-[#06C755] text-white hover:bg-[#05b34c]", icon: "LINE" },
  google: { className: "bg-white text-slate-700 ring-1 ring-[var(--border)] hover:bg-slate-50", icon: "G" },
  apple: { className: "bg-black text-white hover:bg-slate-900", icon: "" },
  yahoo: { className: "bg-[#6001D2] text-white hover:bg-[#4f01ad]", icon: "Y!" },
  github: { className: "bg-[#24292f] text-white hover:bg-[#1b1f24]", icon: "GH" },
};

interface OAuthButtonsProps {
  disabled?: boolean;
  onError?: (message: string) => void;
  onProvidersLoaded?: (count: number) => void;
}

export function OAuthButtons({ disabled, onError, onProvidersLoaded }: OAuthButtonsProps) {
  const { t } = useTranslations();
  const [providers, setProviders] = useState<StudioOAuthProvider[]>([]);
  const [loadingId, setLoadingId] = useState<string | null>(null);
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/studio/auth/oauth/config", { cache: "no-store" })
      .then((r) => r.json())
      .then((body: { data?: { providers?: StudioOAuthProvider[] } }) => {
        if (!cancelled) {
          const list = body.data?.providers ?? [];
          setProviders(list);
          onProvidersLoaded?.(list.length);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setProviders([]);
          onProvidersLoaded?.(0);
        }
      })
      .finally(() => {
        if (!cancelled) setBooting(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (booting || providers.length === 0) return null;

  const labelFor = (key: StudioOAuthProvider["labelKey"]) => {
    switch (key) {
      case "line":
        return t.auth.line;
      case "google":
        return t.auth.google;
      case "apple":
        return t.auth.apple;
      case "yahoo":
        return t.auth.yahoo;
      default:
        return t.auth.github;
    }
  };

  const handleClick = async (provider: StudioOAuthProvider) => {
    if (disabled || loadingId) return;
    setLoadingId(provider.id);
    try {
      await startOAuthProvider(provider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "第三方登录失败";
      onError?.(msg);
      setLoadingId(null);
    }
  };

  return (
    <div className="space-y-2.5">
      {providers.map((provider) => {
        const style = PROVIDER_STYLES[provider.labelKey] ?? PROVIDER_STYLES.google;
        const busy = loadingId === provider.id;
        return (
          <button
            key={provider.id}
            type="button"
            disabled={disabled || Boolean(loadingId)}
            onClick={() => handleClick(provider)}
            className={`flex h-11 w-full items-center justify-center gap-2 rounded-xl text-[13px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${style.className}`}
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : provider.labelKey === "apple" ? (
              <span aria-hidden className="text-[15px] leading-none">
                
              </span>
            ) : style.icon ? (
              <span className="text-[11px] font-bold tracking-tight">{style.icon}</span>
            ) : null}
            {labelFor(provider.labelKey)}
          </button>
        );
      })}
    </div>
  );
}
