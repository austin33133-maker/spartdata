import { billingTokenUrl, billingTopupUrl, billingUsageUrl } from "./billing-routes";
import { NEWAPI_CONSOLE, newApiConsolePath } from "./newapi-routes";
import type { UserSession } from "./types";

/** 管理后台 — New API role=100 或 allowlist 账号。 */
export const ADMIN_USERNAMES = new Set([
  "max-1688@outlook.com",
  "spartdata@sohu.com",
  "max-1688",
  "spartdata-boss",
]);

export function isAdminUser(user: UserSession | null | undefined): boolean {
  if (!user) return false;
  if (user.vipTier === "admin") return true;
  if (user.username && ADMIN_USERNAMES.has(user.username)) return true;
  if (user.email && ADMIN_USERNAMES.has(user.email)) return true;
  return false;
}

const COCKPIT_PATH = "/cockpit/";
export const ADMIN_HOME = "/admin";

export function adminNewApiDashboardUrl(): string {
  return NEWAPI_CONSOLE.channel;
}

export function adminCockpitEmbedUrl(): string {
  return process.env.NEXT_PUBLIC_COCKPIT_PATH || COCKPIT_PATH;
}

export function adminManagementUrl(): string {
  return ADMIN_HOME;
}

/** @deprecated use adminManagementUrl */
export function adminBossCockpitUrl(): string {
  return ADMIN_HOME;
}

/** @deprecated alias → /admin */
export function adminFounderUrl(): string {
  return ADMIN_HOME;
}

export function adminDashboardHomeUrl(): string {
  return ADMIN_HOME;
}

export function adminOpsUrl(): string {
  return ADMIN_HOME;
}

export function adminGatewayUrl(): string {
  return NEWAPI_CONSOLE.channel;
}

export function adminUsersUrl(): string {
  return NEWAPI_CONSOLE.user;
}

export function adminSettingsUrl(): string {
  return NEWAPI_CONSOLE.setting;
}

export function adminDashboardUrl(): string {
  return ADMIN_HOME;
}

export function adminLoginUrl(dashboardSuffix: string): string {
  const next = newApiConsolePath(dashboardSuffix);
  return `/login?next=${encodeURIComponent(next)}`;
}

export function adminNavPath(id: AdminNavItem["id"]): string {
  switch (id) {
    case "cockpit":
      return ADMIN_HOME;
    case "console":
    case "gateway":
      return NEWAPI_CONSOLE.channel;
    case "users":
      return NEWAPI_CONSOLE.user;
    case "settings":
      return NEWAPI_CONSOLE.setting;
    case "tokens":
      return NEWAPI_CONSOLE.token;
    case "usage":
      return NEWAPI_CONSOLE.log;
    case "topup":
      return NEWAPI_CONSOLE.topup;
    default:
      return NEWAPI_CONSOLE.channel;
  }
}

export interface AdminNavItem {
  id: string;
  href: string;
  labelKey: "cockpit" | "console" | "gateway" | "users" | "settings" | "tokens" | "usage" | "topup";
}

export function getAdminNavItems(): AdminNavItem[] {
  return [
    { id: "cockpit", href: ADMIN_HOME, labelKey: "cockpit" },
    { id: "console", href: NEWAPI_CONSOLE.channel, labelKey: "console" },
    { id: "gateway", href: adminGatewayUrl(), labelKey: "gateway" },
    { id: "users", href: adminUsersUrl(), labelKey: "users" },
    { id: "settings", href: adminSettingsUrl(), labelKey: "settings" },
    { id: "tokens", href: billingTokenUrl(), labelKey: "tokens" },
    { id: "usage", href: billingUsageUrl(), labelKey: "usage" },
    { id: "topup", href: billingTopupUrl(), labelKey: "topup" },
  ];
}
