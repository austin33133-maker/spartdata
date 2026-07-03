"use client";

import Link from "next/link";
import { ShowcaseMedia } from "@/components/platform/ShowcaseMedia";
import { HOME_HOME_BANNERS } from "@/lib/spart-themes";

/** d.design 式四列精选 Banner */
export function StudioHomeBanners() {
  return (
    <div className="studio-home-banners">
      {HOME_HOME_BANNERS.map((banner) => (
        <Link
          key={banner.id}
          href={banner.href}
          className="studio-home-banner group relative overflow-hidden rounded-[14px] ring-1 ring-[#ebebeb]"
        >
          <div className="absolute inset-0">
            <ShowcaseMedia
              seed={banner.id}
              alt={banner.title}
              categoryKey={banner.categoryKey}
              fill
              className="absolute inset-0"
            />
          </div>
          <div
            className="absolute inset-0 z-[1]"
            style={{ background: banner.overlay }}
          />
          <div className="relative z-[2] flex h-full min-h-[140px] flex-col justify-end p-4 md:min-h-[168px]">
            {"badge" in banner && banner.badge && (
              <span className="mb-2 w-fit rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
                {banner.badge}
              </span>
            )}
            <p className="text-[15px] font-bold leading-snug text-white md:text-[16px]">
              {banner.title}
            </p>
            {banner.subtitle && (
              <p className="mt-0.5 text-[11px] text-white/75">{banner.subtitle}</p>
            )}
          </div>
        </Link>
      ))}
    </div>
  );
}
