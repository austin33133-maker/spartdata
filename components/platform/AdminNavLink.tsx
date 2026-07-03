"use client";

import type { MouseEvent, ReactNode } from "react";
import { useAuth } from "@/lib/auth-context";
import { adminLoginUrl, isAdminUser } from "@/lib/admin-routes";
import { dashboardDeepLink } from "@/lib/dashboard-routes";
import { fetchSelfNewApi } from "@/lib/newapi-auth";

interface AdminNavLinkProps {
  /** New API dashboard suffix, e.g. `/console/channel`. */
  path: string;
  className?: string;
  children: ReactNode;
}

/** Paths that live on Studio (not New API dashboard). */
function isStudioAdminPath(path: string): boolean {
  return (
    path.startsWith("/admin") ||
    path.startsWith("/founder") ||
    path.startsWith("/cockpit")
  );
}

/** Deep link into New API console; verifies session before navigation. */
export function AdminNavLink({ path, className, children }: AdminNavLinkProps) {
  const { user, isLoggedIn, loading } = useAuth();
  const target = isStudioAdminPath(path) ? path : dashboardDeepLink(path);
  const loginHref = isStudioAdminPath(path)
    ? `/login?next=${encodeURIComponent(path)}`
    : adminLoginUrl(path);
  const href =
    !loading && isLoggedIn && isAdminUser(user) ? target : loginHref;

  const onClick = async (e: MouseEvent<HTMLAnchorElement>) => {
    if (loading || !isLoggedIn || !isAdminUser(user)) return;
    if (isStudioAdminPath(path)) return;
    const selfResult = await fetchSelfNewApi();
    if (!selfResult.ok && selfResult.reason === "unauthorized") {
      e.preventDefault();
      window.location.href = loginHref;
    }
  };

  return (
    <a href={href} className={className} onClick={onClick}>
      {children}
    </a>
  );
}
