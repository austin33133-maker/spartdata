"use client";

import { cn } from "@/lib/utils";

/** Spart Data geometric mark — no character IP, no third-party likeness. */
export function SpartMark({
  size = "md",
  className,
}: {
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const box = size === "sm" ? "h-8 w-8" : size === "lg" ? "h-12 w-12" : "h-10 w-10";

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-[10px] bg-hermes shadow-sm ring-1 ring-white/10",
        box,
        className
      )}
      aria-hidden
    >
      <svg viewBox="0 0 32 32" className="h-[58%] w-[58%]" fill="none">
        <path
          d="M16 4L26 10V22L16 28L6 22V10L16 4Z"
          stroke="white"
          strokeWidth="1.5"
          fill="rgba(255,255,255,0.12)"
        />
        <path
          d="M16 9L21 12V20L16 23L11 20V12L16 9Z"
          fill="white"
          opacity="0.95"
        />
        <path d="M16 12V21M13 14.5H19" stroke="#F37021" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export function SpartWordmark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <SpartMark size={compact ? "sm" : "md"} />
      <div className="min-w-0 leading-tight">
        <p className="truncate text-[14px] font-semibold tracking-tight text-white">Spart Data</p>
        {!compact && <p className="truncate text-[10px] font-medium text-white/50">Forge Studio</p>}
      </div>
    </div>
  );
}
