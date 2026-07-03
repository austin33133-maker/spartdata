/** Optional IP allowlist for admin surfaces (empty = login-only, no IP gate). */
export function isAdminIpAllowed(request: Request): boolean {
  const raw = process.env.ADMIN_IP_ALLOWLIST?.trim();
  if (!raw) return true;

  const allowed = raw
    .split(/[,;\s]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (!allowed.length) return true;

  const forwarded = request.headers.get("x-forwarded-for");
  const ip =
    forwarded?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip")?.trim() ||
    request.headers.get("cf-connecting-ip")?.trim() ||
    "";

  if (!ip) return false;
  return allowed.some((entry) => ip === entry || ip.startsWith(entry));
}

export function adminIpDeniedResponse(request: Request): Response {
  const base =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://www.spartdata.com";
  return new Response("Admin access restricted to approved networks.", {
    status: 403,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "no-store",
      Link: `<${base}/>; rel=home`,
    },
  });
}
