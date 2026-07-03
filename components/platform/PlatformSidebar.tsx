"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  ChevronRight,
  Home,
  Layers,
  Moon,
  Package,
  Settings,
  Sparkles,
  Video,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getPlatformSidebar, type NavGroup } from "@/lib/navigation";
import { getAdminNavItems, adminNavPath, isAdminUser } from "@/lib/admin-routes";
import { AdminNavLink } from "@/components/platform/AdminNavLink";
import { ForgeArt } from "@/components/brand/ForgeArt";
import { SpartWordmark } from "@/components/brand/SpartMark";
import { useAuth } from "@/lib/auth-context";
import { useTranslations } from "@/lib/i18n";
import { useState } from "react";

function isNavGroup(item: unknown): item is NavGroup {
  return typeof item === "object" && item !== null && "items" in item;
}

const WORKFLOW_SCENES = [
  {
    id: "listing",
    href: "/ai-tool/image-generator?preset=ec-product",
    label: "商品主图批量",
    hint: "Listing stills",
    icon: Package,
  },
  {
    id: "motion",
    href: "/ai-tool/video-generator",
    label: "商品短视频",
    hint: "Product clips",
    icon: Video,
  },
  {
    id: "remix",
    href: "/inspiration",
    label: "灵感同款",
    hint: "Remix presets",
    icon: Sparkles,
  },
] as const;

export function PlatformSidebar({
  mobileOpen = false,
  onNavigate,
  variant = "studio",
}: {
  mobileOpen?: boolean;
  onNavigate?: () => void;
  variant?: "studio" | "admin";
}) {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const { t } = useTranslations();
  const { user } = useAuth();
  const sidebar = getPlatformSidebar(t);
  const adminItems = getAdminNavItems();
  const showAdmin = isAdminUser(user);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/" || pathname === "/image-model";
    const base = href.split("?")[0];
    return pathname === base || pathname.startsWith(`${base}/`);
  };

  return (
    <aside
      className={cn(
        "forge-sidebar fixed inset-y-0 left-0 z-50 transition-transform duration-150 ease-out lg:static lg:translate-x-0",
        mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}
    >
      <div className="border-b border-white/[0.08] px-4 py-4">
        <Link href="/" onClick={onNavigate} className="block">
          <SpartWordmark />
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-2 py-3">
        <Link
          href="/"
          onClick={onNavigate}
          className={cn("forge-nav-item", pathname === "/" && "forge-nav-item-active")}
        >
          <Home className="h-4 w-4 shrink-0 opacity-70" />
          工作台
        </Link>

        {variant === "admin" && (
          <p className="px-3 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/35">
            Operations
          </p>
        )}

        <p className="px-3 pb-1 pt-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/35">
          Workflows
        </p>

        {WORKFLOW_SCENES.map((scene) => {
          const Icon = scene.icon;
          return (
            <Link
              key={scene.id}
              href={scene.href}
              onClick={onNavigate}
              className={cn(
                "forge-scene-item",
                isActive(scene.href) && "forge-nav-item-active"
              )}
            >
              <ForgeArt seed={scene.id} className="h-9 w-9 shrink-0 rounded-[8px]" />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium text-white/90">{scene.label}</span>
                <span className="block truncate text-[10px] text-white/40">{scene.hint}</span>
              </span>
              <Icon className="h-3.5 w-3.5 shrink-0 text-white/30" />
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => setMoreOpen((v) => !v)}
          className="forge-nav-item mt-1 w-full justify-between"
        >
          <span className="flex items-center gap-2.5">
            <Layers className="h-4 w-4 shrink-0 opacity-70" />
            全部工具
          </span>
          {moreOpen ? (
            <ChevronDown className="h-3.5 w-3.5 text-white/40" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-white/40" />
          )}
        </button>

        {moreOpen && (
          <div className="ml-3 space-y-0.5 border-l border-white/10 pl-2">
            {sidebar.map((item) => {
              if (isNavGroup(item)) {
                return item.items.map((sub) => (
                  <Link
                    key={sub.href}
                    href={sub.href}
                    onClick={onNavigate}
                    className={cn(
                      "forge-nav-item text-[12px]",
                      isActive(sub.href) && "forge-nav-item-active"
                    )}
                  >
                    {sub.label}
                  </Link>
                ));
              }
              if (item.href === "/") return null;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "forge-nav-item text-[12px]",
                    isActive(item.href) && "forge-nav-item-active"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        )}

        {showAdmin && variant !== "admin" && (
          <div className="mt-4 border-t border-white/[0.08] pt-3">
            <p className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/35">
              {t.adminNav.section}
            </p>
            {adminItems.slice(0, 3).map((item) => (
              <AdminNavLink
                key={item.id}
                path={adminNavPath(item.id)}
                className="forge-nav-item block text-[12px]"
              >
                {t.adminNav[item.labelKey]}
              </AdminNavLink>
            ))}
          </div>
        )}

        {variant === "admin" && showAdmin && (
          <div className="mt-2 space-y-0.5">
            {adminItems.map((item) => (
              <AdminNavLink
                key={item.id}
                path={adminNavPath(item.id)}
                className={cn(
                  "forge-nav-item block text-[12px]",
                  pathname.startsWith(adminNavPath(item.id)) && "forge-nav-item-active"
                )}
              >
                {t.adminNav[item.labelKey]}
              </AdminNavLink>
            ))}
            <Link href="/" className="forge-nav-item mt-2 block text-[12px] text-white/50">
              ← 返回 Studio
            </Link>
          </div>
        )}
      </nav>

      <div className="flex items-center justify-center gap-0.5 border-t border-white/[0.08] p-2 text-white/40">
        <button type="button" className="forge-icon-btn" title="Dark mode">
          <Moon className="h-3.5 w-3.5" />
        </button>
        <Link href="/me/settings" className="forge-icon-btn" title="Settings">
          <Settings className="h-3.5 w-3.5" />
        </Link>
      </div>
    </aside>
  );
}
