import { NextResponse } from "next/server";

import { adminIpDeniedResponse, isAdminIpAllowed } from "@/lib/admin-access-server";
import { requireAdminFromRequest } from "@/lib/admin-auth-server";
import { NEWAPI_CONSOLE } from "@/lib/newapi-routes";

export const dynamic = "force-dynamic";

function publicBase(request: Request): string {
  const host =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host") ||
    "www.spartdata.com";
  const proto =
    process.env.NODE_ENV === "production"
      ? "https"
      : request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || "https";
  return `${proto}://${host}`;
}

/**
 * /admin — Studio admin login required; lands on New API channel console (same account).
 * Optional ADMIN_IP_ALLOWLIST for network hardening. No passwordless bypass.
 */
export async function GET(request: Request) {
  if (!isAdminIpAllowed(request)) {
    return adminIpDeniedResponse(request);
  }

  const target = NEWAPI_CONSOLE.channel;
  const base = publicBase(request);

  if (await requireAdminFromRequest(request)) {
    return NextResponse.redirect(new URL(target, base));
  }

  const login = new URL("/login", base);
  login.searchParams.set("next", target);
  return NextResponse.redirect(login);
}
