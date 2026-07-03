"use client";

interface GenerationStatusPillProps {
  active: number;
  total: number;
  label: string;
  scrollLabel: string;
  onScrollToBottom: () => void;
  visible: boolean;
}

export function GenerationStatusPill({
  active,
  total,
  label,
  scrollLabel,
  onScrollToBottom,
  visible,
}: GenerationStatusPillProps) {
  if (!visible || total === 0) return null;

  return (
    <button
      type="button"
      onClick={onScrollToBottom}
      className="fixed bottom-[280px] right-8 z-40 flex items-center gap-2 rounded-full border border-[var(--border)] bg-white/95 px-4 py-2 text-[11px] font-medium text-slate-600 shadow-premium backdrop-blur-sm transition duration-150 hover:border-hermes/30 hover:text-hermes"
    >
      <span className="inline-flex h-2 w-2 animate-pulse rounded-full bg-sky-400" />
      {active}/{total} {label}
      <span className="text-slate-400">·</span>
      {scrollLabel}
    </button>
  );
}
