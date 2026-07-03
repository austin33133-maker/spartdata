import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { applySecurityHeaders } from "@/lib/security-headers";

const APEX_TO_WWW: Record<string, string> = {
  "spartdata.com": "www.spartdata.com",
  "spartdata.ai": "www.spartdata.ai",
};

export function middleware(request: NextRequest) {
  const host = request.headers.get("host")?.split(":")[0] ?? "";
  const pathname = request.nextUrl.pathname;
  const wwwHost = APEX_TO_WWW[host];

  if (wwwHost) {
    const url = request.nextUrl.clone();
    url.hostname = wwwHost;
    url.protocol = "https";
    return applySecurityHeaders(NextResponse.redirect(url, 308), pathname);
  }

  return applySecurityHeaders(NextResponse.next(), pathname);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|s-assets/v2/_next/static|favicon.ico|showcase|brand).*)"],
};
