"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import {
  adminCockpitEmbedUrl,
  adminNewApiDashboardUrl,
  isAdminUser,
} from "@/lib/admin-routes";
import { StudioShell } from "@/components/studio/StudioShell";
import { AdminRoiDashboard } from "@/components/admin/AdminRoiDashboard";
import { SpartMark } from "@/components/brand/SpartMark";

interface AdminCockpitFrameProps {
  loginNext: string;
}

type AdminTab = "newapi" | "roi" | "cockpit";

const BOOTSTRAP_KEY = "spart_cockpit_bootstrap";
const IFRAME_HEIGHT = "h-[calc(100dvh-52px)] min-h-[480px]";

function AdminShell({ children }: { children: React.ReactNode }) {
  return (
    <StudioShell immersive showHeader={false} showCreationDock={false}>
      {children}
    </StudioShell>
  );
}

function injectAdminSkin(doc: Document | null) {
  if (!doc || doc.getElementById("spart-admin-skin")) return;
  const link = doc.createElement("link");
  link.id = "spart-admin-skin";
  link.rel = "stylesheet";
  link.href = "/spart-admin-skin.css";
  doc.head.appendChild(link);
}

export function AdminCockpitFrame({ loginNext }: AdminCockpitFrameProps) {
  const { user, loading, isLoggedIn } = useAuth();
  const router = useRouter();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [tab, setTab] = useState<AdminTab>("newapi");
  const [cockpitSrc, setCockpitSrc] = useState<string | null>(null);
  const [bootError, setBootError] = useState<string | null>(null);

  const newApiDashboardUrl = adminNewApiDashboardUrl();

  useEffect(() => {
    if (loading) return;
    if (!isLoggedIn || !isAdminUser(user)) {
      router.replace(`/login?next=${encodeURIComponent(loginNext)}`);
    }
  }, [loading, isLoggedIn, user, router, loginNext]);

  useEffect(() => {
    if (loading || !isLoggedIn || !isAdminUser(user) || tab !== "cockpit") return;

    void (async () => {
      try {
        const res = await fetch("/api/studio/admin/cockpit-login", {
          method: "POST",
          credentials: "include",
        });
        const data = await res.json();
        if (res.status === 403) {
          setBootError("当前账号无管理权限，请使用管理员账号登录。");
          return;
        }
        if (!res.ok || !data.token) {
          setBootError("运营工具自动登录失败，请联系运维检查 sync-cockpit-secret。");
          return;
        }
        sessionStorage.setItem(
          BOOTSTRAP_KEY,
          JSON.stringify({
            token: data.token,
            expiresAtMs: data.expiresAtMs,
            tokenKey: data.tokenKey,
            expiryKey: data.expiryKey,
          })
        );
        setCockpitSrc(adminCockpitEmbedUrl());
      } catch {
        setBootError("运营工具连接失败。");
      }
    })();
  }, [loading, isLoggedIn, user, tab]);

  const onNewApiLoad = useCallback(() => {
    try {
      injectAdminSkin(iframeRef.current?.contentDocument ?? null);
    } catch {
      /* cross-origin guard */
    }
  }, []);

  const onCockpitLoad = useCallback(() => {
    const raw = sessionStorage.getItem(BOOTSTRAP_KEY);
    if (!raw || !iframeRef.current?.contentWindow) return;

    try {
      const { token, expiresAtMs, tokenKey, expiryKey } = JSON.parse(raw) as {
        token: string;
        expiresAtMs: number;
        tokenKey: string;
        expiryKey: string;
      };
      const storage = iframeRef.current.contentWindow.localStorage;
      storage.setItem(tokenKey, token);
      storage.setItem(expiryKey, String(expiresAtMs));
      sessionStorage.removeItem(BOOTSTRAP_KEY);
      iframeRef.current.contentWindow.location.reload();
    } catch {
      sessionStorage.removeItem(BOOTSTRAP_KEY);
    }
  }, []);

  const loadingView = (text: string) => (
    <AdminShell>
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <SpartMark size="lg" />
        <p className="text-[14px] text-slate-500">{text}</p>
      </div>
    </AdminShell>
  );

  if (loading || !isLoggedIn || !isAdminUser(user)) {
    return loadingView("正在验证管理权限…");
  }

  if (bootError && tab === "cockpit") {
    return (
      <AdminShell>
        <div className="px-3 pt-3 md:px-4">
          <AdminTabs tab={tab} onTab={setTab} />
          <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-6 text-center">
            <SpartMark size="md" />
            <p className="text-[14px] text-slate-600">{bootError}</p>
            <button type="button" className="btn-primary px-5" onClick={() => window.location.reload()}>
              重试
            </button>
          </div>
        </div>
      </AdminShell>
    );
  }

  return (
    <AdminShell>
      <div className="flex h-[100dvh] flex-col overflow-hidden bg-[var(--bg-muted)]">
        <div className="shrink-0 border-b border-[var(--border)] bg-white px-3 py-2 md:px-4">
          <AdminTabs tab={tab} onTab={setTab} />
        </div>

        <div className="min-h-0 flex-1">
          {tab === "newapi" ? (
            <iframe
              ref={iframeRef}
              title="New API 管理后台"
              src={newApiDashboardUrl}
              onLoad={onNewApiLoad}
              className={`${IFRAME_HEIGHT} w-full border-0 bg-white`}
              allow="clipboard-read; clipboard-write"
            />
          ) : tab === "roi" ? (
            <div className="h-full overflow-y-auto px-3 py-4 md:px-4">
              <div className="admin-page-header">
                <h1 className="admin-page-title">ROI ダッシュボード</h1>
                <p className="admin-page-desc">収益・利用状況の概要です。詳細は New API 管理画面をご確認ください。</p>
              </div>
              <AdminRoiDashboard />
            </div>
          ) : cockpitSrc ? (
            <iframe
              ref={iframeRef}
              title="New API 运营工具"
              src={cockpitSrc}
              onLoad={onCockpitLoad}
              className={`${IFRAME_HEIGHT} w-full border-0 bg-white`}
              allow="clipboard-read; clipboard-write"
            />
          ) : (
            loadingView("正在打开运营工具…")
          )}
        </div>
      </div>
    </AdminShell>
  );
}

function AdminTabs({
  tab,
  onTab,
}: {
  tab: AdminTab;
  onTab: (tab: AdminTab) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <TabButton active={tab === "newapi"} onClick={() => onTab("newapi")}>
        New API 控制台
      </TabButton>
      <TabButton active={tab === "roi"} onClick={() => onTab("roi")}>
        投资回报摘要
      </TabButton>
      <TabButton active={tab === "cockpit"} onClick={() => onTab("cockpit")}>
        运营工具
      </TabButton>
    </div>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        active
          ? "rounded-full bg-hermes px-4 py-2 text-[13px] font-semibold text-white"
          : "rounded-full px-4 py-2 text-[13px] font-medium text-slate-500 hover:bg-[var(--bg-muted)]"
      }
    >
      {children}
    </button>
  );
}
