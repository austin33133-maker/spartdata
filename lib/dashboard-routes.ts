import { SITE } from "./data";
import { dashboardDeepLink, newApiConsolePath, NEWAPI_CONSOLE } from "./newapi-routes";

export { NEWAPI_CONSOLE, newApiConsolePath, dashboardDeepLink };

/**
 * Same-site deep link into New API console.
 * Production nginx proxies /console/* → New API :3000 (shared session cookies).
 */
export function dashboardAbsoluteLink(path: string): string {
  const base = SITE.dashboardBase.replace(/\/$/, "");
  return `${base}${newApiConsolePath(path)}`;
}
