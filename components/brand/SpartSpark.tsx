"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

/** Spart 品牌吉祥物 — Hermes 橙 · 堆友式弹跳 */
export function SpartSpark({
  className,
  animated = true,
}: {
  className?: string;
  animated?: boolean;
}) {
  const uid = useId().replace(/:/g, "");
  const hopClass = animated ? "spart-spark-hop-layer" : "";
  const bodyClass = animated ? "spart-spark-body" : "";
  const eyesClass = animated ? "spart-spark-eyes" : "";
  const sunClass = animated ? "spart-spark-sun" : "";
  const raysClass = animated ? "spart-spark-rays" : "";
  const shadowClass = animated ? "spart-spark-shadow" : "";
  const dustClass = animated ? "spart-spark-dust" : "";

  return (
    <div className={cn("spart-spark-stage spart-spark-sunny", className)} aria-hidden>
      <div className="spart-spark-sun-halo" aria-hidden />
      <div className={cn("spart-spark-hop-layer h-full w-full", hopClass)}>
        <svg
          viewBox="0 0 100 100"
          role="presentation"
          aria-hidden
          className="spart-spark-svg h-full w-full overflow-visible"
        >
          <defs>
            <radialGradient id={`${uid}-body`} cx="40%" cy="35%" r="68%">
              <stop offset="0%" stopColor="#fff1a8" />
              <stop offset="30%" stopColor="#ffb347" />
              <stop offset="65%" stopColor="#f37021" />
              <stop offset="100%" stopColor="#d9550a" />
            </radialGradient>
            <radialGradient id={`${uid}-halo`} cx="50%" cy="50%" r="52%">
              <stop offset="0%" stopColor="#ffc94a" stopOpacity="0.45" />
              <stop offset="55%" stopColor="#f37021" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#f37021" stopOpacity="0" />
            </radialGradient>
            <radialGradient id={`${uid}-cheek`} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffe0b8" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#f37021" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle
            cx="50"
            cy="50"
            r="37"
            fill={`url(#${uid}-halo)`}
            className="spart-spark-aura-inner"
          />

          <ellipse
            className={shadowClass}
            cx="50"
            cy="79"
            rx="16"
            ry="3"
            fill="#f37021"
            opacity="0.22"
          />

          <g className={dustClass}>
            <circle cx="42" cy="78" r="1.6" fill="#ffc94a" opacity="0.8" />
            <circle cx="58" cy="78" r="1.4" fill="#ffb347" opacity="0.75" />
            <circle cx="50" cy="80" r="1.2" fill="#f37021" opacity="0.65" />
          </g>

          <g className={bodyClass}>
            <circle cx="50" cy="50" r="24" fill={`url(#${uid}-body)`} />
            <circle cx="50" cy="50" r="24" fill="none" stroke="#ffcc66" strokeWidth="0.8" opacity="0.7" />
            <ellipse cx="39" cy="39" rx="9" ry="5.5" fill="#fff8dc" opacity="0.65" />
            <ellipse cx="37" cy="37" rx="3.5" ry="2" fill="#ffffff" opacity="0.9" />
            <circle cx="50" cy="53" r="13" fill={`url(#${uid}-cheek)`} />

            <g className={eyesClass} fill="#2d1a08">
              <ellipse cx="44" cy="52" rx="2.4" ry="3" />
              <ellipse cx="56" cy="52" rx="2.4" ry="3" />
              <circle cx="45" cy="51" r="1" fill="#ffffff" />
              <circle cx="57" cy="51" r="1" fill="#ffffff" />
            </g>
            <path
              d="M43.5 57.5 Q50 61 56.5 57.5"
              fill="none"
              stroke="#2d1a08"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
            <circle cx="39" cy="55" r="2.2" fill="#ff9a6b" opacity="0.5" />
            <circle cx="61" cy="55" r="2.2" fill="#ff9a6b" opacity="0.5" />

            <g className={raysClass} stroke="#ffc94a" strokeWidth="1.1" strokeLinecap="round" opacity="0.85">
              <line x1="50" y1="6" x2="50" y2="11" />
              <line x1="50" y1="6" x2="46" y2="9" opacity="0.7" />
              <line x1="50" y1="6" x2="54" y2="9" opacity="0.7" />
            </g>
            <g className={sunClass}>
              <circle cx="50" cy="18" r="6.5" fill="#ffe566" stroke="#f37021" strokeWidth="0.7" />
              <circle cx="50" cy="18" r="3.5" fill="#fff8dc" opacity="0.85" />
            </g>
          </g>
        </svg>
      </div>
    </div>
  );
}

export const SpartIpBounce = SpartSpark;
export const SpartBeanBounce = SpartSpark;
export const SpartMangoBounce = SpartSpark;
export const SpartPotatoBounce = SpartSpark;
