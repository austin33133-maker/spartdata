"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Box, ImageIcon, User } from "lucide-react";
import { PlatformShell } from "@/components/platform";
import { StudioFeedCard, type FeedCardItem } from "@/components/studio/StudioFeedCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { buildRemixHref } from "@/lib/showcase";
import type { ModelItem, WorkItem } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ProfileData {
  profile: { id: string; name: string; worksCount: number; modelsCount: number };
  works: WorkItem[];
  models: ModelItem[];
}

export function UserProfilePage({ userId }: { userId: string }) {
  const [data, setData] = useState<ProfileData | null>(null);
  const [tab, setTab] = useState<"works" | "models">("works");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void fetch(`/api/studio/users/${encodeURIComponent(userId)}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((json: ProfileData) => {
        if (!cancelled) setData(json);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const name = data?.profile.name || userId;

  return (
    <PlatformShell showFloatingPrompt={false}>
      <div className="page-container max-w-6xl py-10">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-[var(--radius-surface)] bg-hermes text-2xl font-bold text-white">
            {name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-ink">{name}</h1>
            <p className="num-tabular mt-1 text-[13px] text-slate-500">
              {data?.profile.worksCount ?? 0} 作品 · {data?.profile.modelsCount ?? 0} 模型
            </p>
          </div>
        </div>

        <div className="mt-8 flex gap-2 border-b border-[var(--border)]">
          {(
            [
              { id: "works" as const, label: "作品", icon: ImageIcon },
              { id: "models" as const, label: "模型", icon: Box },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "tab-underline flex items-center gap-2 !pb-3 text-[13px]",
                tab === t.id ? "tab-underline-active" : "text-slate-500 hover:text-ink"
              )}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
            </button>
          ))}
        </div>

        {loading ? (
          <p className="mt-12 text-center text-[13px] text-slate-400">加载中…</p>
        ) : tab === "works" ? (
          data?.works.length ? (
            <div className="studio-masonry mt-8">
              {data.works.map((work) => {
                const item: FeedCardItem = {
                  kind: "work",
                  id: work.id,
                  title: work.title,
                  href: `/inspiration/${work.id}`,
                  aspect: work.params.width / work.params.height,
                  categoryKey: work.categoryKey,
                  author: work.author,
                  authorId: work.authorId,
                };
                return <StudioFeedCard key={work.id} item={item} className="studio-masonry-item" />;
              })}
            </div>
          ) : (
            <EmptyState
              className="mt-10"
              icon={User}
              title="暂无公开作品"
              description="该创作者尚未发布作品到灵感广场。"
              actionLabel="浏览灵感"
              actionHref="/inspiration"
            />
          )
        ) : data?.models.length ? (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
            {data.models.map((m) => (
              <Link
                key={m.id}
                href={m.type === "workflow" ? `/workflow?wf=${m.id}` : `/ai-tool/image-generator?modelid=${m.id}`}
                className="surface-card"
              >
                <div className="relative aspect-[3/4]">
                  <Image src={m.cover} alt="" fill className="object-cover" unoptimized />
                </div>
                <div className="border-t border-[var(--border)] p-3">
                  <p className="truncate text-[13px] font-semibold tracking-tight text-ink">{m.name}</p>
                  <p className="mt-0.5 text-[11px] text-slate-400">{m.baseModel}</p>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState className="mt-10" icon={Box} title="暂无公开模型" description="该创作者尚未发布模型到社区。" />
        )}
      </div>
    </PlatformShell>
  );
}

export function remixWorkHref(work: WorkItem): string {
  return buildRemixHref({ modelId: work.modelId, params: work.params });
}
