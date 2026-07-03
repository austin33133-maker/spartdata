import type { HomeTab } from "./types";
import type { Translation } from "./i18n/types";

export interface NavItem {
  href: string;
  label: string;
  external?: boolean;
}

export interface NavGroup {
  id: string;
  label: string;
  items: NavItem[];
  collapsible?: boolean;
}

export function getPlatformSidebar(t: Translation): (NavItem | NavGroup)[] {
  return [
    { href: "/", label: t.nav.home },
    {
      id: "create",
      label: t.nav.create,
      collapsible: true,
      items: [
        { href: "/ai-tool/image-generator", label: t.nav.imageGen },
        { href: "/ai-tool/video-generator", label: t.nav.videoGen },
        { href: "/generate", label: t.nav.webui },
        { href: "/comfyui", label: t.nav.comfyui },
        { href: "/workflow", label: "工作流" },
        { href: "/ai-tool/apps", label: t.nav.aiApps },
        { href: "/ai-tool/batch", label: "批量工作流" },
      ],
    },
    { href: "/asset", label: t.nav.assets },
    { href: "/me/works", label: t.nav.profile },
    { href: "/tutorial/1", label: t.nav.tutorial },
    { href: "/apis", label: t.nav.api },
  ];
}

export function getHomeTabs(t: Translation): { id: HomeTab; label: string; href: string }[] {
  return [
    { id: "models", label: t.home.tabs.models, href: "/image-model" },
    { id: "video-effects", label: t.home.tabs["video-effects"], href: "/video-effect" },
    { id: "inspire", label: t.home.tabs.inspire, href: "/inspiration" },
    { id: "workflows", label: t.home.tabs.workflows, href: "/workflows" },
  ];
}

export function getCategoryFilters(t: Translation): Record<HomeTab, string[]> {
  return {
    models: t.filters.models,
    "video-effects": t.filters.videoEffects,
    inspire: t.filters.inspire,
    workflows: t.filters.workflows,
  };
}

export function tabFromPath(pathname: string): HomeTab {
  if (pathname.startsWith("/video-effect")) return "video-effects";
  if (pathname.startsWith("/inspiration")) return "inspire";
  if (pathname.startsWith("/workflows")) return "workflows";
  if (pathname.startsWith("/models") || pathname.startsWith("/image-model")) return "models";
  if (pathname === "/") return "inspire";
  return "models";
}

/** @deprecated use getPlatformSidebar */
export const PLATFORM_SIDEBAR = [] as (NavItem | NavGroup)[];
/** @deprecated use getHomeTabs */
export const HOME_TABS = [] as ReturnType<typeof getHomeTabs>;
/** @deprecated use getCategoryFilters */
export const CATEGORY_FILTERS = {} as Record<HomeTab, string[]>;
