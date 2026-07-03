"use client";

import Link from "next/link";
import { ImageIcon, Video, HardDrive, Sparkles } from "lucide-react";
import { useTranslations } from "@/lib/i18n";
import {
  DAILY_BONUS_QUOTA,
  NEWCOMER_PERKS,
  approxCreativeImages,
  approxVideos,
} from "@/lib/quota";

interface BenefitGridProps {
  pt?: number;
  className?: string;
}

export function BenefitGrid({ pt = DAILY_BONUS_QUOTA, className = "" }: BenefitGridProps) {
  const { t, tf } = useTranslations();
  const images = approxCreativeImages(pt);
  const videos = approxVideos(pt);

  const items = [
    {
      icon: ImageIcon,
      label: tf(t.benefits.images, { count: String(images) }),
      bg: "from-sky-50 to-blue-100 text-sky-700",
    },
    {
      icon: Video,
      label: tf(t.benefits.videos, { count: String(videos) }),
      bg: "from-hermes-50 to-orange-100 text-hermes-700",
    },
    {
      icon: HardDrive,
      label: tf(t.benefits.storage, { gb: String(NEWCOMER_PERKS.storageGb) }),
      bg: "from-amber-50 to-orange-100 text-orange-700",
    },
    {
      icon: Sparkles,
      label: t.benefits.models,
      bg: "from-orange-50 to-hermes-100 text-hermes-700",
    },
  ];

  return (
    <div className={`grid grid-cols-2 gap-2.5 ${className}`}>
      {items.map(({ icon: Icon, label, bg }) => (
        <div
          key={label}
          className={`flex flex-col items-center rounded-2xl bg-gradient-to-br ${bg} px-3 py-4 text-center`}
        >
          <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-white/80 shadow-sm">
            <Icon className="h-5 w-5" />
          </div>
          <p className="text-[11px] font-semibold leading-snug">{label}</p>
        </div>
      ))}
    </div>
  );
}

interface BenefitCtaProps {
  href?: string;
  onClick?: () => void;
  label: string;
  variant?: "dark" | "gradient";
}

export function BenefitCta({ href, onClick, label, variant = "dark" }: BenefitCtaProps) {
  const cls =
    variant === "gradient"
      ? "bg-hermes text-white hover:bg-hermes-700"
      : "bg-ink text-white hover:bg-ink-800";
  const base = `btn-primary mt-5 w-full ${cls}`;

  if (!href) {
    return (
      <button type="button" onClick={onClick} className={base}>
        {label}
      </button>
    );
  }

  return (
    <Link href={href} onClick={onClick} className={base}>
      {label}
    </Link>
  );
}
