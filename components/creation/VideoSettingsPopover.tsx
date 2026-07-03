"use client";

import { useTranslations } from "@/lib/i18n";

interface VideoSettingsPopoverProps {
  open: boolean;
  aspect: string;
  quality: string;
  duration: number;
  maxDuration?: number;
  audio: boolean;
  onAspect: (v: string) => void;
  onQuality: (v: string) => void;
  onDuration: (v: number) => void;
  onAudio: (v: boolean) => void;
}

const ASPECTS = ["Auto", "16:9", "4:3", "1:1", "3:4", "9:16", "21:9"];
const QUALITIES = ["480P", "720P", "1080P"];

export function VideoSettingsPopover({
  open,
  aspect,
  quality,
  duration,
  maxDuration = 10,
  audio,
  onAspect,
  onQuality,
  onDuration,
  onAudio,
}: VideoSettingsPopoverProps) {
  const { t } = useTranslations();
  if (!open) return null;

  return (
    <div className="absolute bottom-full left-0 z-20 mb-2 w-[min(420px,92vw)] rounded-[var(--radius-surface)] border border-[var(--border)] bg-white p-4 shadow-premium-lg">
      <p className="mb-3 text-sm font-semibold text-ink">{t.creation.videoSettings}</p>
      <p className="mb-2 text-[11px] font-medium text-slate-500">{t.creation.aspectRatio}</p>
      <div className="flex flex-wrap gap-2">
        {ASPECTS.map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => onAspect(a)}
            className={`rounded-lg px-2.5 py-1 text-[11px] ${aspect === a ? "bg-hermes text-white" : "bg-[#f7f8fa] text-slate-600"}`}
          >
            {a}
          </button>
        ))}
      </div>
      <p className="mb-2 mt-3 text-[11px] font-medium text-slate-500">{t.creation.quality}</p>
      <div className="flex gap-2">
        {QUALITIES.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => onQuality(q)}
            className={`rounded-lg px-3 py-1.5 text-[11px] ${quality === q ? "bg-hermes text-white" : "bg-[#f7f8fa] text-slate-600"}`}
          >
            {q}
          </button>
        ))}
      </div>
      <p className="mb-2 mt-3 text-[11px] font-medium text-slate-500">{t.creation.duration}</p>
      <input
        type="range"
        min={3}
        max={maxDuration}
        value={Math.min(duration, maxDuration)}
        onChange={(e) => onDuration(Number(e.target.value))}
        className="w-full accent-hermes"
      />
      <div className="mt-1 text-[11px] text-slate-500">{duration}s</div>
      <div className="mt-3 flex items-center justify-between">
        <span className="text-[11px] font-medium text-slate-500">{t.creation.audio}</span>
        <div className="flex gap-1 rounded-lg bg-[#f7f8fa] p-1">
          <button
            type="button"
            onClick={() => onAudio(true)}
            className={`rounded-md px-3 py-1 text-[11px] ${audio ? "bg-hermes text-white" : "text-slate-600"}`}
          >
            {t.creation.on}
          </button>
          <button
            type="button"
            onClick={() => onAudio(false)}
            className={`rounded-md px-3 py-1 text-[11px] ${!audio ? "bg-hermes text-white" : "text-slate-600"}`}
          >
            {t.creation.off}
          </button>
        </div>
      </div>
    </div>
  );
}
