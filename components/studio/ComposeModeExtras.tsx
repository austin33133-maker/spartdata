"use client";

import { cn } from "@/lib/utils";
import type { ComposeModeId } from "@/lib/compose-modes";
import { COMPOSE_VIDEO_DURATIONS, COMPOSE_ASPECT_RATIOS } from "@/lib/compose-models";

/** 模式专属参数 — 时长 / 画幅（模型由下拉选择器负责） */
export function ComposeModeExtras({
  mode,
  videoDuration,
  onVideoDurationChange,
  aspectRatio,
  onAspectRatioChange,
  settingsOpen,
}: {
  mode: ComposeModeId;
  videoDuration: string;
  onVideoDurationChange: (value: string) => void;
  aspectRatio: string;
  onAspectRatioChange: (value: string) => void;
  settingsOpen: boolean;
}) {
  if (!settingsOpen) return null;
  if (mode !== "image" && mode !== "video") return null;

  return (
    <div className="studio-compose-extras">
      {mode === "video" && (
        <>
          <p className="studio-compose-extras-label">时长</p>
          <div className="studio-compose-extras-row">
            {COMPOSE_VIDEO_DURATIONS.map((d) => (
              <button
                key={d}
                type="button"
                className={cn("studio-feed-chip", videoDuration === d && "studio-feed-chip-active")}
                onClick={() => onVideoDurationChange(d)}
              >
                {d}
              </button>
            ))}
          </div>
        </>
      )}
      <p className="studio-compose-extras-label">画幅</p>
      <div className="studio-compose-extras-row">
        {COMPOSE_ASPECT_RATIOS.map((r) => (
          <button
            key={r}
            type="button"
            className={cn("studio-feed-chip", aspectRatio === r && "studio-feed-chip-active")}
            onClick={() => onAspectRatioChange(r)}
          >
            {r}
          </button>
        ))}
      </div>
    </div>
  );
}
