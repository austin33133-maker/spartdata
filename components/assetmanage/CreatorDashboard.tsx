"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BarChart3, Heart, ImageIcon, TrendingUp, Video } from "lucide-react";
import {
  loadAssetHistory,
  syncAssetHistoryFromServer,
  type AssetRecord,
} from "@/lib/asset-history";
import { useAuth } from "@/lib/auth-context";
import { useRequireAuth } from "@/lib/use-require-auth";
import { cn } from "@/lib/utils";

function computeStats(items: AssetRecord[]) {
  const images = items.filter((i) => i.type === "image").length;
  const videos = items.filter((i) => i.type === "video").length;
  const published = items.filter((i) => i.published).length;
  const favorites = items.filter((i) => i.favorite).length;
  const last7 = items.filter((i) => {
    const d = new Date(i.createdAt).getTime();
    return Date.now() - d < 7 * 86400000;
  }).length;
  return { total: items.length, images, videos, published, favorites, last7 };
}

export function CreatorDashboard({ variant = "overview" }: { variant?: "overview" | "data" }) {
  const { user } = useAuth();
  const { ready } = useRequireAuth("/assetmanage");
  const [items, setItems] = useState<AssetRecord[]>([]);

  useEffect(() => {
    if (!ready) return;
    void syncAssetHistoryFromServer().then(setItems).catch(() => setItems(loadAssetHistory()));
  }, [ready]);

  const stats = useMemo(() => computeStats(items), [items]);
  const recent = items.slice(0, variant === "data" ? 50 : 12);

  if (!ready) return null;

  if (variant === "data") {
    return (
      <div>
        <p className="mb-4 text-sm text-slate-500">欢迎，{user?.username || "Creator"}</p>
        <DataTable recent={recent} />
      </div>
    );
  }

  return (
    <div>
      <p className="mb-6 text-sm text-slate-500">欢迎，{user?.username || "Creator"}</p>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "总作品", value: stats.total, icon: BarChart3 },
          { label: "已发布", value: stats.published, icon: TrendingUp },
          { label: "近 7 日", value: stats.last7, icon: TrendingUp },
          { label: "收藏", value: stats.favorites, icon: Heart },
        ].map((s) => (
          <div key={s.label} className="stat-card">
            <s.icon className="h-5 w-5 text-hermes" />
            <p className="num-tabular mt-3 text-2xl font-semibold tracking-tight text-ink">{s.value}</p>
            <p className="text-[12px] text-slate-500">{s.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border)] bg-white p-5">
          <h2 className="font-semibold text-ink">类型分布</h2>
          <div className="mt-4 space-y-3">
            {[
              { label: "图片", count: stats.images, icon: ImageIcon, color: "bg-sky-500" },
              { label: "视频", count: stats.videos, icon: Video, color: "bg-violet-500" },
            ].map((row) => (
              <div key={row.label} className="flex items-center gap-3">
                <row.icon className="h-4 w-4 text-slate-400" />
                <span className="w-12 text-sm text-slate-600">{row.label}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#f0f2f5]">
                  <div
                    className={cn("h-full rounded-full", row.color)}
                    style={{
                      width: `${stats.total ? Math.round((row.count / stats.total) * 100) : 0}%`,
                    }}
                  />
                </div>
                <span className="w-8 text-right text-sm tabular-nums text-slate-500">{row.count}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-muted)] p-5">
          <h2 className="font-semibold text-ink">快捷入口</h2>
          <div className="mt-4 grid grid-cols-2 gap-2">
            {[
              { href: "/train", label: "LoRA 训练" },
              { href: "/workflow", label: "工作流" },
              { href: "/ai-tool/apps", label: "AI 工具箱" },
              { href: "/me/works", label: "我的主页" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-xl border border-[var(--border)] bg-white px-3 py-3 text-center text-[12px] font-medium text-slate-700 hover:border-hermes/30"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h2 className="font-semibold text-ink">最近创作</h2>
        <DataTable recent={recent} />
      </div>
    </div>
  );
}

function DataTable({ recent }: { recent: AssetRecord[] }) {
  if (recent.length === 0) {
    return <p className="mt-4 text-sm text-slate-500">暂无记录，去 Studio 开始创作。</p>;
  }

  return (
    <div className="mt-4 overflow-x-auto rounded-2xl border border-[var(--border)]">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead className="bg-[var(--bg-muted)] text-[11px] uppercase tracking-wide text-slate-400">
          <tr>
            <th className="px-4 py-3">预览</th>
            <th className="px-4 py-3">提示词</th>
            <th className="px-4 py-3">模型</th>
            <th className="px-4 py-3">时间</th>
            <th className="px-4 py-3">状态</th>
          </tr>
        </thead>
        <tbody>
          {recent.map((item) => (
            <tr key={item.id} className="border-t border-[var(--border)]">
              <td className="px-4 py-2">
                <div className="relative h-10 w-10 overflow-hidden rounded-lg bg-[var(--bg-subtle)]">
                  {item.type === "image" ? (
                    <Image src={item.url} alt="" fill className="object-cover" unoptimized />
                  ) : (
                    <Video className="m-2 h-6 w-6 text-slate-300" />
                  )}
                </div>
              </td>
              <td className="max-w-[200px] truncate px-4 py-2 text-slate-700">{item.prompt}</td>
              <td className="px-4 py-2 text-slate-500">{item.model}</td>
              <td className="px-4 py-2 text-slate-400">{item.createdAt.slice(0, 10)}</td>
              <td className="px-4 py-2">
                {item.published ? (
                  <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                    已发布
                  </span>
                ) : (
                  <span className="text-[11px] text-slate-400">私有</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
