"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Box, CreditCard, Crown, Globe, Heart, ImageIcon, Settings, Wallet } from "lucide-react";
import { PlatformShell } from "@/components/platform";
import { ApiKeyPanel } from "@/components/platform/ApiKeyPanel";
import { EmptyState } from "@/components/ui/EmptyState";
import { useAuth } from "@/lib/auth-context";
import {
  filterAssetHistory,
  loadAssetHistory,
  syncAssetHistoryFromServer,
  toggleAssetFavorite,
  type AssetRecord,
} from "@/lib/asset-history";
import { useRequireAuth } from "@/lib/use-require-auth";
import { cn } from "@/lib/utils";

const TABS = [
  { id: "works", label: "我的作品", icon: ImageIcon },
  { id: "favorites", label: "我的收藏", icon: Heart },
  { id: "models", label: "我的模型", icon: Box },
  { id: "membership", label: "会员", icon: Crown, href: "/me/membership" },
  { id: "billing", label: "账单", icon: CreditCard, href: "/me/billing" },
  { id: "topup", label: "加油包", icon: Wallet, href: "/me/topup" },
  { id: "earnings", label: "收益", icon: Wallet },
  { id: "settings", label: "设置", icon: Settings },
] as const;

export function MePageClient({ tab }: { tab: string }) {
  const { user, logout } = useAuth();
  const router = useRouter();
  const { ready } = useRequireAuth(`/me/${tab}`);
  const [assets, setAssets] = useState<AssetRecord[]>([]);

  useEffect(() => {
    if (!ready) return;
    if (tab === "works") {
      router.replace("/asset?tab=history");
      return;
    }
    if (tab === "favorites") {
      router.replace("/asset?tab=favorites");
      return;
    }
    void syncAssetHistoryFromServer().then(setAssets).catch(() => setAssets(loadAssetHistory()));
  }, [ready, tab, router]);

  const works = useMemo(
    () => filterAssetHistory(assets, { favoritesOnly: tab === "favorites" }),
    [assets, tab]
  );

  if (!ready) return null;

  return (
    <PlatformShell showFloatingPrompt={false}>
      <div className="page-container max-w-5xl py-8">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Account</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">个人中心</h1>

        <div className="hide-scrollbar mt-6 flex gap-2 overflow-x-auto pb-1">
          {TABS.map((t) => {
            const href = "href" in t && t.href ? t.href : `/me/${t.id}`;
            const active = tab === t.id;
            return (
              <Link
                key={t.id}
                href={href}
                className={cn(
                  "flex min-h-[40px] shrink-0 items-center gap-2 px-4 text-[13px] font-medium transition duration-150",
                  active ? "chip-active" : "chip"
                )}
              >
                <t.icon className="h-4 w-4" />
                {t.label}
              </Link>
            );
          })}
        </div>

        {tab === "works" && (
          <div className="mt-8">
            {works.length === 0 ? (
              <EmptyState
                icon={ImageIcon}
                title="还没有作品"
                description="在 Studio 创作坞或 WebUI 生成后，作品会出现在这里。"
                actionLabel="开始创作"
                actionHref="/"
              />
            ) : (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
                {works.map((item) => (
                  <div key={item.id} className="surface-card">
                    <div className="relative aspect-square bg-[var(--bg-subtle)]">
                      {item.type === "video" ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <video src={item.url} className="h-full w-full object-cover" muted playsInline />
                      ) : (
                        <Image src={item.url} alt="" fill className="object-cover" unoptimized />
                      )}
                    </div>
                    <div className="border-t border-[var(--border)] p-2.5">
                      <p className="truncate text-[11px] font-medium text-ink">{item.prompt || item.model}</p>
                      <div className="mt-1 flex items-center justify-between">
                        <span className="text-[10px] text-slate-400">{item.model}</span>
                        <button
                          type="button"
                          onClick={() => setAssets(toggleAssetFavorite(item.id))}
                          className={cn("btn-ghost min-h-[32px] min-w-[32px] p-1", item.favorite ? "text-rose-500" : "text-slate-300")}
                        >
                          <Heart className="h-3.5 w-3.5" fill={item.favorite ? "currentColor" : "none"} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "favorites" && (
          <div className="mt-8">
            {works.length === 0 ? (
              <EmptyState
                icon={Heart}
                title="收藏夹为空"
                description="在作品卡片上点击心形即可收藏。"
                actionLabel="浏览灵感"
                actionHref="/inspiration"
              />
            ) : (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4">
                {works.map((item) => (
                  <div key={item.id} className="surface-card relative aspect-square">
                    <Image src={item.url} alt="" fill className="object-cover" unoptimized />
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === "models" && (
          <EmptyState
            className="mt-8"
            icon={Box}
            title="你还没有发布 LoRA 模型"
            description="训练完成后可发布到模型广场，获得曝光与分成。"
            actionLabel="开始 LoRA 训练"
            actionHref="/train"
          />
        )}

        {tab === "earnings" && (
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="stat-card">
              <p className="num-tabular text-3xl font-semibold tracking-tight text-hermes">{user?.credits ?? 0} pt</p>
              <p className="mt-1 text-[13px] text-slate-500">当前算力余额</p>
              <Link href="/me/topup" className="mt-3 inline-flex text-[13px] font-semibold text-hermes hover:underline">
                购买加油包 →
              </Link>
            </div>
            <div className="stat-card">
              <p className="num-tabular text-3xl font-semibold tracking-tight text-ink">0 pt</p>
              <p className="mt-1 text-[13px] text-slate-500">模型分成收益（发布模型后开启）</p>
            </div>
          </div>
        )}

        {tab === "settings" && (
          <div className="mt-8 space-y-6">
            <div className="stat-card">
              <h2 className="flex items-center gap-2 text-[15px] font-semibold tracking-tight text-ink">
                <Settings className="h-4 w-4" />
                账户信息
              </h2>
              <dl className="mt-4 space-y-2 text-[13px] text-slate-600">
                <div className="flex justify-between gap-4 border-b border-[var(--border)] pb-2">
                  <dt className="text-slate-400">用户名</dt>
                  <dd className="font-medium text-ink">{user?.username}</dd>
                </div>
                <div className="flex justify-between gap-4 border-b border-[var(--border)] pb-2">
                  <dt className="text-slate-400">邮箱</dt>
                  <dd className="truncate font-medium text-ink">{user?.email}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-slate-400">会员</dt>
                  <dd className="font-medium text-ink">{user?.vipTier || "Free"}</dd>
                </div>
              </dl>
            </div>
            <div className="overflow-hidden rounded-[var(--radius-surface)] bg-ink p-1 ring-1 ring-[var(--border)]">
              <ApiKeyPanel className="!border-0 !bg-transparent" />
            </div>
            <Link href="/publish" className="btn-ghost inline-flex gap-2 px-0 text-[13px] font-semibold text-hermes hover:bg-transparent">
              <Globe className="h-4 w-4" />
              发布作品到灵感广场
            </Link>
            <button
              type="button"
              onClick={() => void logout().then(() => router.push("/"))}
              className="btn-ghost px-0 text-[13px] text-red-600 hover:bg-transparent"
            >
              退出登录
            </button>
          </div>
        )}
      </div>
    </PlatformShell>
  );
}
