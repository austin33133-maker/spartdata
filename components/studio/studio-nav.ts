import type { LucideIcon } from "lucide-react";
import { Bot, FolderOpen, Home, ImageIcon, Plug } from "lucide-react";
import type { Translation } from "@/lib/i18n/types";

export interface StudioNavItem {
  id: string;
  href: string;
  labelKey: keyof Translation["nav"];
  icon: LucideIcon;
  badge?: string;
  match?: (path: string) => boolean;
}

/** Primary nav — real product surfaces only (JP market IA). */
export const STUDIO_NAV: StudioNavItem[] = [
  {
    id: "home",
    href: "/",
    labelKey: "home",
    icon: Home,
    match: (p) => p === "/",
  },
  {
    id: "create",
    href: "/ai-tool/image-generator",
    labelKey: "imageGen",
    icon: ImageIcon,
    match: (p) =>
      p.startsWith("/ai-tool") ||
      p.startsWith("/generate") ||
      p === "/",
  },
  {
    id: "agent",
    href: "/canvas",
    labelKey: "openStudio",
    icon: Bot,
    badge: "Beta",
    match: (p) => p.startsWith("/canvas"),
  },
  {
    id: "assets",
    href: "/asset",
    labelKey: "assets",
    icon: FolderOpen,
    match: (p) => p.startsWith("/asset"),
  },
  {
    id: "api",
    href: "/apis",
    labelKey: "api",
    icon: Plug,
    match: (p) => p.startsWith("/apis") || p.startsWith("/docs"),
  },
];

export const STUDIO_NAV_FOOTER: StudioNavItem[] = [];

export function isStudioNavActive(item: StudioNavItem, pathname: string): boolean {
  if (item.match) return item.match(pathname);
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function studioNavLabel(item: StudioNavItem, t: Translation): string {
  return t.nav[item.labelKey] ?? item.id;
}
