"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Download, Heart, LayoutGrid, Sparkles } from "lucide-react";
import { ShowcaseMedia } from "@/components/platform/ShowcaseMedia";
import { CreatorAvatar } from "@/components/brand/CreatorAvatar";
import { getWorkById } from "@/lib/work-resolver";
import { getShowcaseEntryById, getShowcaseRefSeed } from "@/lib/showcase";
import { buildAgentHref, buildAssetAgentHref, navigateToAgent, resolveFeedDownloadUrl } from "@/lib/feed-card-actions";
import { FeedSameStylePanel } from "@/components/studio/FeedSameStylePanel";
import { AgentCanvasToast } from "@/components/agent/AgentCanvasToast";
import { useAuth } from "@/lib/auth-context";
import { useAuthModal } from "@/lib/auth-modal-context";
import { useAgentEntryToast } from "@/lib/use-agent-entry-toast";
import { useStudioBrowseContext } from "@/lib/studio-browse-context";
import { isWorkLiked, persistLike, readLikedIds } from "@/lib/inspire-likes";
import { USER_CHANGED_EVENT } from "@/lib/user-scoped-storage";
import { cn, formatNumber } from "@/lib/utils";
import { useTranslations } from "@/lib/i18n";

export interface FeedCardItem {
  id: string;
  title: string;
  href: string;
  aspect: number;
  categoryKey?: string;
  kind: "work" | "asset";
  assetUrl?: string;
  assetType?: "image" | "video";
  author?: string;
  authorId?: string;
}

/** d.design 式瀑布流卡片 — hover 操作 + 创作者芒芒头像 */
export function StudioFeedCard({
  item,
  className,
  compact = false,
  expandedSameStyle,
  onSameStyleExpandChange,
}: {
  item: FeedCardItem;
  className?: string;
  compact?: boolean;
  /** 受控：展开一键同款面板（d.design 卡片下方文字区） */
  expandedSameStyle?: boolean;
  onSameStyleExpandChange?: (expanded: boolean) => void;
}) {
  const router = useRouter();
  const { t } = useTranslations();
  const { isLoggedIn } = useAuth();
  const { openAuth } = useAuthModal();
  const browse = useStudioBrowseContext();
  const work = item.kind === "work" ? getWorkById(item.id) : undefined;
  const entry = item.kind === "work" ? getShowcaseEntryById(item.id) : undefined;
  const refSeed = item.kind === "work" ? getShowcaseRefSeed(item.id) : undefined;
  const baseLikes = entry?.likes ?? work?.likes ?? 0;
  const authorName = item.author ?? work?.author ?? entry?.author;
  const authorId = item.authorId ?? work?.authorId ?? entry?.authorId;

  const [localSameStyleOpen, setLocalSameStyleOpen] = useState(false);
  const sameStyleOpen = expandedSameStyle ?? localSameStyleOpen;

  const setSameStyleOpen = (open: boolean) => {
    onSameStyleExpandChange?.(open);
    if (expandedSameStyle === undefined) setLocalSameStyleOpen(open);
  };

  const [liked, setLiked] = useState(false);
  const { phase: agentToastPhase, startEntryToast, visible: agentToastVisible } = useAgentEntryToast();

  useEffect(() => {
    setLiked(isWorkLiked(item.id));
  }, [item.id]);

  useEffect(() => {
    const refresh = () => setLiked(readLikedIds().has(item.id));
    window.addEventListener(USER_CHANGED_EVENT, refresh);
    return () => window.removeEventListener(USER_CHANGED_EVENT, refresh);
  }, [item.id]);

  const likeCount = baseLikes + (liked ? 1 : 0);
  const agentHref = work
    ? buildAgentHref(work)
    : buildAssetAgentHref(item.title, item.id, item.assetType);

  const sendToAgent = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isLoggedIn) {
      openAuth("login");
      return;
    }
    if (work) void navigateToAgent(router, work, "feed");
    else router.push(agentHref);
  };

  const toggleLike = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const next = !liked;
    setLiked(next);
    persistLike(item.id, next);
  };

  const downloadMedia = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const url = resolveFeedDownloadUrl(item.id, item.kind, item.assetUrl);
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = `${item.id}.${blob.type.includes("video") ? "mp4" : "png"}`;
      a.click();
      URL.revokeObjectURL(objectUrl);
    } catch {
      window.open(url, "_blank");
    }
  };

  const openSameStyle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (work) {
      if (browse) {
        void browse.loadSameStyleFromWork(work);
        return;
      }
      if (sameStyleOpen) {
        setSameStyleOpen(false);
        return;
      }
      setSameStyleOpen(true);
      requestAnimationFrame(() => {
        document.getElementById(`feed-same-style-${item.id}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      });
    } else {
      router.push(item.href);
    }
  };

  const media = useMemo(
    () =>
      item.kind === "asset" && item.assetUrl ? (
        item.assetType === "video" ? (
          // eslint-disable-next-line jsx-a11y/media-has-caption
          <video
            src={item.assetUrl}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            autoPlay
            muted
            loop
            playsInline
          />
        ) : (
          <Image
            src={item.assetUrl}
            alt={item.title}
            fill
            unoptimized
            className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        )
      ) : (
        <ShowcaseMedia
          seed={item.id}
          alt={item.title}
          categoryKey={item.categoryKey}
          fill
          className="absolute inset-0"
        />
      ),
    [item]
  );

  return (
    <>
      {agentToastVisible && (
        <div className="agent-canvas-toast-fixed-wrap">
          <AgentCanvasToast visible phase={agentToastPhase} source="feed" />
        </div>
      )}
      <article
        className={cn("studio-feed-card group", sameStyleOpen && "studio-feed-card-expanded", className)}
        id={sameStyleOpen ? `feed-same-style-${item.id}` : undefined}
      >
      <div className="studio-feed-card-inner">
        <Link
          href={item.href}
          className="studio-feed-card-media block"
          style={{ aspectRatio: item.kind === "work" ? `${item.aspect}` : "1" }}
        >
          {media}
          {refSeed && (
            <div className="studio-feed-card-ref" aria-hidden>
              <ShowcaseMedia
                seed={refSeed}
                alt=""
                categoryKey={entry?.categoryKey}
                fill
                className="absolute inset-0"
                hoverScale={false}
              />
            </div>
          )}
          <div className="studio-feed-card-shade" aria-hidden />
        </Link>

        {!sameStyleOpen && (
        <div className="studio-feed-card-float">
          <button
            type="button"
            className="studio-feed-card-icon"
            aria-label="使用同款"
            title="使用同款"
            onClick={openSameStyle}
          >
            <LayoutGrid className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="studio-feed-card-icon"
            aria-label="下载"
            title="下载"
            onClick={downloadMedia}
          >
            <Download className="h-4 w-4" />
          </button>
          <button
            type="button"
            className={cn("studio-feed-card-icon", liked && "studio-feed-card-icon-liked")}
            aria-label="喜欢"
            onClick={toggleLike}
          >
            <Heart className={cn("h-4 w-4", liked && "fill-current")} />
            <span className="text-[12px] font-medium tabular-nums">{formatNumber(likeCount)}</span>
          </button>
        </div>
        )}

        {!sameStyleOpen && (
        <div className={cn("studio-feed-card-panel", compact && "studio-feed-card-panel-compact")}>
          <button
            type="button"
            className="studio-feed-card-btn studio-feed-card-btn-primary"
            onClick={openSameStyle}
          >
            {t.inspire.remix}
          </button>
          <button
            type="button"
            className="studio-feed-card-btn studio-feed-card-btn-agent"
            onClick={sendToAgent}
          >
            <Sparkles className="h-3.5 w-3.5" />
            {t.inspire.sendToAgent}
          </button>
        </div>
        )}

        {authorName && authorId && !compact && (
          <div className="studio-feed-card-author-bar">
            <CreatorAvatar
              authorId={authorId}
              name={authorName}
              workId={item.id}
              size="xs"
            />
          </div>
        )}
      </div>
      {sameStyleOpen && work && !browse && (
        <FeedSameStylePanel work={work} onClose={() => setSameStyleOpen(false)} />
      )}
    </article>
    </>
  );
}
