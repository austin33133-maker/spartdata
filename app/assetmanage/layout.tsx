"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { PlatformShell } from "@/components/platform";
import { cn } from "@/lib/utils";

const CREATOR_NAV = [
  { href: "/assetmanage", label: "概览" },
  { href: "/assetmanage/data", label: "数据明细" },
  { href: "/publish", label: "发布管理" },
];

export default function AssetManageLayout({ children }: { children?: React.ReactNode }) {
  const pathname = usePathname();
  const isData = pathname.includes("/data");

  return (
    <PlatformShell showCreationDock={false}>
      <div className="studio-canvas">
        <div className="studio-canvas-inner">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Creator</p>
              <h1 className="mt-1 text-[20px] font-semibold text-ink">创作者中心</h1>
            </div>
            <Link href="/publish" className="studio-billing-cta">
              发布模型
            </Link>
          </div>

          <div className="mb-6 flex flex-wrap gap-2">
            {CREATOR_NAV.map((item) => {
              const active =
                item.href === "/assetmanage/data"
                  ? isData
                  : !isData && pathname.startsWith("/assetmanage");
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={active ? "studio-chip studio-chip-active" : "studio-chip"}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {children}
        </div>
      </div>
    </PlatformShell>
  );
}
