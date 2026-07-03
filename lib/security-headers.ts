/** Enterprise security headers — applied in middleware for all HTML/API responses. */
export function applySecurityHeaders(response: Response, pathname: string): Response {
  const headers = response.headers;
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("X-Frame-Options", "SAMEORIGIN");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(), payment=()");
  headers.set("X-DNS-Prefetch-Control", "on");

  if (process.env.NODE_ENV === "production") {
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
  }

  const isApi = pathname.startsWith("/api/");
  if (!isApi) {
    headers.set(
      "Content-Security-Policy",
      [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://challenges.cloudflare.com",
        // unsafe-eval: required by Next.js runtime / some bundled deps — see CHANGES.md module 7
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: blob: https:",
        "font-src 'self' data:",
        "connect-src 'self' https://www.spartdata.com https://challenges.cloudflare.com https://api.qrserver.com",
        "frame-src 'self' https://challenges.cloudflare.com https://www.spartdata.com",
        "media-src 'self' blob: https:",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
        "frame-ancestors 'self'",
      ].join("; ")
    );
  }

  return response;
}
