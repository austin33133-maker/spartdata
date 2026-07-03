"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";

import { PlatformShell } from "@/components/platform";
import { completeOAuthCallback } from "@/lib/oauth-studio";
import { useAuth } from "@/lib/auth-context";
import { fetchSelfNewApi } from "@/lib/newapi-auth";

function OAuthCallbackInner() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { signIn } = useAuth();
  const [error, setError] = useState("");

  const provider = typeof params.provider === "string" ? params.provider : "";
  const search = searchParams.toString() ? `?${searchParams.toString()}` : "";

  useEffect(() => {
    if (!provider) return;
    let cancelled = false;

    (async () => {
      try {
        const result = await completeOAuthCallback(provider, search);
        if (cancelled) return;
        if (!result.success) {
          setError(result.message || "第三方登录失败");
          return;
        }
        const selfResult = await fetchSelfNewApi(result.userId != null ? String(result.userId) : undefined);
        if (cancelled) return;
        if (!selfResult.ok) {
          setError("登录成功，但无法读取账号信息，请重试");
          return;
        }
        await signIn(selfResult.user, { redirectAfterLogin: true });
        router.replace("/");
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "第三方登录失败");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [provider, search, router, signIn]);

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-4 text-center">
      {!error ? (
        <>
          <Loader2 className="h-8 w-8 animate-spin text-hermes" />
          <p className="text-sm text-slate-600">正在完成登录…</p>
        </>
      ) : (
        <>
          <p className="text-sm text-red-600">{error}</p>
          <button
            type="button"
            onClick={() => router.replace("/login")}
            className="rounded-xl bg-hermes px-4 py-2 text-sm font-semibold text-white"
          >
            返回登录
          </button>
        </>
      )}
    </div>
  );
}

export default function OAuthCallbackPage() {
  return (
    <PlatformShell showPromoModal={false} showWelcomeModal={false} showExitIntent={false}>
      <Suspense
        fallback={
          <div className="flex min-h-[50vh] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-hermes" />
          </div>
        }
      >
        <OAuthCallbackInner />
      </Suspense>
    </PlatformShell>
  );
}
