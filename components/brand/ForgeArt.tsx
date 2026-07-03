"use client";

import { cn } from "@/lib/utils";
import { getForgeArtSpec, type ForgePattern } from "@/lib/forge-art";

function PatternLayer({ pattern, c2, c3 }: { pattern: ForgePattern; c2: string; c3: string }) {
  if (pattern === "grid") {
    return (
      <>
        <defs>
          <pattern id="forge-grid" width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke={c3} strokeWidth="0.5" opacity="0.35" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#forge-grid)" />
        <rect x="12%" y="18%" width="76%" height="8%" rx="4" fill={c2} opacity="0.55" />
        <rect x="12%" y="32%" width="52%" height="6%" rx="3" fill={c3} opacity="0.45" />
      </>
    );
  }
  if (pattern === "beam") {
    return (
      <>
        <ellipse cx="78%" cy="22%" rx="34%" ry="28%" fill={c2} opacity="0.35" />
        <ellipse cx="22%" cy="78%" rx="40%" ry="32%" fill={c3} opacity="0.5" />
        <rect x="8%" y="42%" width="84%" height="3%" rx="1.5" fill={c2} opacity="0.7" />
      </>
    );
  }
  if (pattern === "arc") {
    return (
      <>
        <path d="M 0 70 Q 50 20 100 55 T 100 100 L 0 100 Z" fill={c2} opacity="0.4" />
        <circle cx="72%" cy="32%" r="18%" fill={c3} opacity="0.55" />
      </>
    );
  }
  return (
    <>
      <rect x="10%" y="24%" width="36%" height="52%" rx="8" fill={c3} opacity="0.55" />
      <rect x="50%" y="34%" width="38%" height="38%" rx="8" fill={c2} opacity="0.45" />
    </>
  );
}

export function ForgeArt({
  seed,
  className,
  label,
}: {
  seed: string;
  className?: string;
  label?: string;
}) {
  const spec = getForgeArtSpec(seed);

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      role={label ? "img" : undefined}
      aria-label={label}
    >
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="100" height="100" fill={spec.c1} />
        <g transform={`rotate(${spec.angle} 50 50)`}>
          <PatternLayer pattern={spec.pattern} c2={spec.c2} c3={spec.c3} />
        </g>
      </svg>
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, #fff 0, #fff 1px, transparent 0, transparent 50%)",
          backgroundSize: "8px 8px",
        }}
      />
    </div>
  );
}
