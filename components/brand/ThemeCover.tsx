"use client";

import { cn } from "@/lib/utils";
import type { SpartThemeId } from "@/lib/spart-themes";

const ACCENT = "#F37021";
const ACCENT2 = "#FF8C42";

function ThemeSvg({ theme }: { theme: SpartThemeId }) {
  switch (theme) {
    case "ecom":
      return (
        <>
          <rect width="100" height="100" fill="#FAFAFA" />
          <rect x="20" y="62" width="60" height="8" rx="4" fill="#E8E8E8" />
          <rect x="28" y="28" width="44" height="32" rx="6" fill="#fff" stroke="#EBEBEB" strokeWidth="1.5" />
          <circle cx="50" cy="44" r="10" fill={ACCENT} opacity="0.85" />
          <rect x="35" y="72" width="30" height="4" rx="2" fill={ACCENT} opacity="0.4" />
        </>
      );
    case "food":
      return (
        <>
          <rect width="100" height="100" fill="#FFF8F0" />
          <ellipse cx="50" cy="55" rx="32" ry="22" fill="#fff" stroke="#F0E6DC" strokeWidth="1.5" />
          <circle cx="42" cy="50" r="8" fill={ACCENT} opacity="0.7" />
          <circle cx="58" cy="52" r="6" fill="#4ADE80" opacity="0.6" />
          <path d="M30 38 Q50 28 70 38" stroke={ACCENT2} strokeWidth="2" fill="none" opacity="0.5" />
        </>
      );
    case "poster3d":
      return (
        <>
          <rect width="100" height="100" fill="#EEF4FF" />
          <rect x="18" y="30" width="28" height="28" rx="8" fill={ACCENT} opacity="0.75" />
          <rect x="38" y="22" width="24" height="24" rx="6" fill="#818CF8" opacity="0.65" />
          <rect x="52" y="38" width="30" height="30" rx="10" fill="#34D399" opacity="0.55" />
          <text x="50" y="82" textAnchor="middle" fontSize="8" fill="#64748B" fontWeight="600">
            3D
          </text>
        </>
      );
    case "camp":
      return (
        <>
          <rect width="100" height="100" fill="#F0FDF4" />
          <path d="M0 70 L100 70 L100 100 L0 100 Z" fill="#86EFAC" opacity="0.35" />
          <path d="M35 68 L50 42 L65 68 Z" fill={ACCENT} opacity="0.8" />
          <rect x="47" y="58" width="6" height="12" fill="#78350F" opacity="0.5" />
          <circle cx="75" cy="30" r="10" fill="#FDE047" opacity="0.7" />
        </>
      );
    case "beauty":
      return (
        <>
          <rect width="100" height="100" fill="#FFF5F7" />
          <rect x="38" y="25" width="10" height="40" rx="5" fill="#FDA4AF" opacity="0.7" />
          <rect x="52" y="30" width="8" height="32" rx="4" fill={ACCENT} opacity="0.55" />
          <ellipse cx="50" cy="72" rx="22" ry="6" fill="#FCE7F3" />
          <circle cx="65" cy="35" r="5" fill="#F472B6" opacity="0.5" />
        </>
      );
    case "video":
      return (
        <>
          <rect width="100" height="100" fill="#0F172A" />
          <rect x="15" y="22" width="70" height="45" rx="6" fill="#1E293B" stroke="#334155" strokeWidth="1" />
          <polygon points="44,35 44,55 62,45" fill={ACCENT} />
          <rect x="15" y="72" width="40" height="4" rx="2" fill="#475569" />
          <rect x="15" y="80" width="28" height="3" rx="1.5" fill="#334155" />
        </>
      );
    case "fashion":
      return (
        <>
          <rect width="100" height="100" fill="#F8FAFC" />
          <path d="M50 25 L35 40 L35 75 L65 75 L65 40 Z" fill="#E2E8F0" />
          <path d="M50 25 L42 40 L58 40 Z" fill={ACCENT} opacity="0.6" />
          <rect x="30" y="78" width="40" height="3" rx="1.5" fill="#CBD5E1" />
        </>
      );
    case "architecture":
      return (
        <>
          <rect width="100" height="100" fill="#EFF6FF" />
          <rect x="25" y="35" width="18" height="50" fill="#94A3B8" opacity="0.5" />
          <rect x="45" y="20" width="22" height="65" fill="#64748B" opacity="0.55" />
          <rect x="69" y="42" width="14" height="43" fill="#94A3B8" opacity="0.45" />
          <rect x="0" y="85" width="100" height="15" fill="#BFDBFE" opacity="0.4" />
        </>
      );
    case "interior":
      return (
        <>
          <rect width="100" height="100" fill="#FFFBEB" />
          <rect x="10" y="55" width="80" height="30" rx="4" fill="#D6D3D1" opacity="0.5" />
          <rect x="22" y="42" width="35" height="18" rx="3" fill={ACCENT} opacity="0.35" />
          <circle cx="75" cy="35" r="8" fill="#FDE68A" opacity="0.6" />
          <rect x="15" y="20" width="70" height="3" rx="1.5" fill="#E7E5E4" />
        </>
      );
    case "portrait":
      return (
        <>
          <rect width="100" height="100" fill="#FDF4FF" />
          <circle cx="50" cy="38" r="16" fill="#F5D0FE" opacity="0.6" />
          <ellipse cx="50" cy="72" rx="22" ry="18" fill="#E9D5FF" opacity="0.45" />
          <circle cx="44" cy="36" r="2" fill="#64748B" />
          <circle cx="56" cy="36" r="2" fill="#64748B" />
        </>
      );
    case "cyber":
      return (
        <>
          <rect width="100" height="100" fill="#0C0A1D" />
          <rect x="10" y="60" width="80" height="3" fill={ACCENT} opacity="0.8" />
          <rect x="20" y="40" width="15" height="25" fill="#6366F1" opacity="0.5" />
          <rect x="45" y="30" width="20" height="35" fill="#A855F7" opacity="0.45" />
          <rect x="70" y="45" width="12" height="20" fill={ACCENT2} opacity="0.55" />
        </>
      );
    case "game":
      return (
        <>
          <rect width="100" height="100" fill="#1E1B4B" />
          <path d="M50 25 L58 55 L85 55 L63 72 L71 95 L50 78 L29 95 L37 72 L15 55 L42 55 Z" fill={ACCENT} opacity="0.75" />
          <circle cx="50" cy="52" r="6" fill="#FDE047" opacity="0.8" />
        </>
      );
    case "pet":
      return (
        <>
          <rect width="100" height="100" fill="#FFF7ED" />
          <circle cx="50" cy="48" r="18" fill="#FED7AA" opacity="0.7" />
          <circle cx="38" cy="38" r="6" fill="#FED7AA" />
          <circle cx="62" cy="38" r="6" fill="#FED7AA" />
          <circle cx="44" cy="46" r="2.5" fill="#451A03" />
          <circle cx="56" cy="46" r="2.5" fill="#451A03" />
          <ellipse cx="50" cy="52" rx="3" ry="2" fill="#FB923C" />
        </>
      );
    case "beverage":
      return (
        <>
          <rect width="100" height="100" fill="#FEF3C7" />
          <rect x="40" y="35" width="20" height="35" rx="4" fill="#fff" stroke="#D6D3D1" strokeWidth="1" />
          <ellipse cx="50" cy="35" rx="12" ry="4" fill="#78350F" opacity="0.3" />
          <path d="M48 28 Q50 18 52 28" stroke="#E5E7EB" strokeWidth="1.5" fill="none" />
          <circle cx="50" cy="22" r="3" fill="#E5E7EB" opacity="0.6" />
        </>
      );
    case "floral":
      return (
        <>
          <rect width="100" height="100" fill="#FDF2F8" />
          <circle cx="38" cy="45" r="10" fill="#FBCFE8" />
          <circle cx="55" cy="40" r="12" fill="#F9A8D4" opacity="0.7" />
          <circle cx="62" cy="55" r="9" fill="#FDA4AF" opacity="0.65" />
          <rect x="48" y="55" width="4" height="25" rx="2" fill="#86EFAC" opacity="0.6" />
        </>
      );
    case "tech":
      return (
        <>
          <rect width="100" height="100" fill="#111827" />
          <rect x="32" y="30" width="36" height="44" rx="8" fill="#1F2937" stroke="#374151" strokeWidth="1.5" />
          <rect x="38" y="38" width="24" height="24" rx="4" fill="#111827" />
          <circle cx="50" cy="50" r="8" fill={ACCENT} opacity="0.85" />
          <rect x="42" y="68" width="16" height="3" rx="1.5" fill="#4B5563" />
        </>
      );
    case "abstract":
    default:
      return (
        <>
          <rect width="100" height="100" fill="#FAFAFA" />
          <ellipse cx="30" cy="40" rx="22" ry="18" fill={ACCENT} opacity="0.35" />
          <ellipse cx="65" cy="55" rx="25" ry="20" fill="#818CF8" opacity="0.3" />
          <ellipse cx="50" cy="75" rx="18" ry="14" fill={ACCENT2} opacity="0.25" />
        </>
      );
  }
}

export function ThemeCover({
  theme,
  className,
  label,
  showLabel = false,
}: {
  theme: SpartThemeId;
  className?: string;
  label?: string;
  showLabel?: boolean;
}) {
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
        <ThemeSvg theme={theme} />
      </svg>
      {showLabel && label && (
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/50 to-transparent px-2 py-2">
          <p className="truncate text-[10px] font-medium text-white">{label}</p>
        </div>
      )}
    </div>
  );
}
