/**
 * New API console paths — single account, same-origin proxy to :3000.
 * Studio links here for billing, tokens, usage, and admin console.
 */
export const NEWAPI_CONSOLE = {
  channel: "/console/channel",
  user: "/console/user",
  setting: "/console/setting",
  token: "/console/token",
  log: "/console/log",
  topup: "/console/topup",
  detail: "/console/detail",
  task: "/console/task",
} as const;

export type NewApiConsolePath = (typeof NEWAPI_CONSOLE)[keyof typeof NEWAPI_CONSOLE];

/** Normalize a path segment into a same-site New API console URL. */
export function newApiConsolePath(path: string): string {
  if (!path || path === "/") return NEWAPI_CONSOLE.channel;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (normalized.startsWith("/console/")) return normalized.replace(/\/+/g, "/");
  if (normalized === "/log") return NEWAPI_CONSOLE.log;
  if (normalized === "/topup") return NEWAPI_CONSOLE.topup;
  if (normalized.startsWith("/dashboard/")) {
    return normalized.replace(/^\/dashboard/, "").replace(/\/+/g, "/") || NEWAPI_CONSOLE.channel;
  }
  return `${NEWAPI_CONSOLE.channel}${normalized}`.replace(/\/+/g, "/");
}

/** @deprecated use newApiConsolePath — kept for incremental migration */
export function dashboardDeepLink(path: string): string {
  return newApiConsolePath(path);
}
