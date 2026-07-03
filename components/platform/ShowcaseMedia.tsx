"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { ThemeCover } from "@/components/brand/ThemeCover";
import { resolveWorkTheme, resolveWorkTitle } from "@/lib/spart-themes";
import {
  getShowcaseEntryById,
  resolveShowcaseImageSrc,
  showcaseImagePath,
  showcaseVideoPath,
} from "@/lib/showcase";

interface ShowcaseMediaProps {
  seed: string;
  alt: string;
  className?: string;
  fill?: boolean;
  categoryKey?: string;
  showLabel?: boolean;
  /** 视口内自动播放视频（需本地 mp4 存在） */
  autoplayVideo?: boolean;
  hoverScale?: boolean;
  fallbackUrl?: string;
  alwaysMotion?: boolean;
}

type MediaMode = "video" | "image" | "remote" | "fallback";

/** 展示 AI 视频 / 静图 — 本地 WebP → PNG → 远程兜底 → SVG 主题 */
export function ShowcaseMedia({
  seed,
  alt,
  className,
  fill,
  categoryKey,
  showLabel,
  autoplayVideo = false,
  hoverScale = true,
  fallbackUrl: fallbackUrlProp,
  alwaysMotion = true,
}: ShowcaseMediaProps) {
  const entry = getShowcaseEntryById(seed);
  const remoteSrc = fallbackUrlProp ?? entry?.fallbackImageUrl;
  const [mode, setMode] = useState<MediaMode>(() =>
    autoplayVideo ? "video" : "image"
  );
  const [localSrc, setLocalSrc] = useState(() => resolveShowcaseImageSrc(seed));
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const theme = resolveWorkTheme(seed, categoryKey);
  const title = resolveWorkTitle(seed, alt);
  const videoSrc = showcaseVideoPath(seed);

  useEffect(() => {
    setLocalSrc(resolveShowcaseImageSrc(seed));
    if (!autoplayVideo) setMode("image");
  }, [seed, autoplayVideo]);

  useEffect(() => {
    if (mode !== "video" || !autoplayVideo) return;
    const v = videoRef.current;
    if (v) void v.play().catch(() => undefined);
  }, [mode, autoplayVideo]);

  useEffect(() => {
    if (mode !== "video" || !autoplayVideo) return;
    const node = wrapRef.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        const video = videoRef.current;
        if (!video) return;
        if (entry.isIntersecting) {
          void video.play().catch(() => undefined);
        } else {
          video.pause();
        }
      },
      { threshold: 0.12, rootMargin: "120px" }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [mode, autoplayVideo]);

  const mediaClass = cn(
    "h-full w-full object-cover",
    alwaysMotion && "studio-media-kenburns",
    hoverScale && "transition-transform duration-300 ease-out group-hover:scale-110",
    fill && "absolute inset-0",
    className
  );

  if (mode === "video") {
    return (
      <div ref={wrapRef} className={cn("studio-media-wrap", fill && "absolute inset-0 h-full w-full")}>
        {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
        <video
          ref={videoRef}
          src={videoSrc}
          poster={localSrc || showcaseImagePath(seed)}
          muted
          loop
          playsInline
          preload="metadata"
          className={mediaClass}
          onError={() => setMode("image")}
        />
      </div>
    );
  }

  if (mode === "image") {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={localSrc}
        alt={title}
        loading="lazy"
        decoding="async"
        className={cn(
          mediaClass,
          "studio-media-kenburns",
          fill && "absolute inset-0 h-full w-full"
        )}
        onError={() => {
          if (localSrc.endsWith(".webp")) {
            setLocalSrc(showcaseImagePath(seed));
            return;
          }
          setMode(remoteSrc ? "remote" : "fallback");
        }}
      />
    );
  }

  if (mode === "remote" && remoteSrc) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={remoteSrc}
        alt={title}
        loading="lazy"
        decoding="async"
        className={cn(
          mediaClass,
          "studio-media-kenburns",
          fill && "absolute inset-0 h-full w-full"
        )}
        onError={() => setMode("fallback")}
      />
    );
  }

  return (
    <ThemeCover
      theme={theme}
      label={title}
      showLabel={showLabel}
      className={cn(fill && "absolute inset-0 h-full w-full", className)}
    />
  );
}
