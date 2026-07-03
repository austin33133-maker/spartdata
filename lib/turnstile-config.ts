const APEX_HOSTS = new Set(["spartdata.com", "spartdata.ai"]);

function isApexHost(host: string): boolean {
  return APEX_HOSTS.has(host);
}

/** Server API / siteverify — runtime env only (never NEXT_PUBLIC; avoids build-time inlining). */
export function resolveTurnstileSiteKeyServer(hostname?: string): string {
  const host = hostname ?? "";
  if (isApexHost(host)) {
    return (
      process.env.TURNSTILE_SITE_KEY_APEX?.trim() ||
      process.env.TURNSTILE_SITE_KEY?.trim() ||
      ""
    );
  }
  return (
    process.env.TURNSTILE_SITE_KEY_WWW?.trim() ||
    process.env.TURNSTILE_SITE_KEY?.trim() ||
    ""
  );
}

/** Client fallback when /api/studio/auth/turnstile-config is unavailable. */
export function resolveTurnstileSiteKey(hostname?: string): string {
  const host =
    hostname ??
    (typeof window !== "undefined" ? window.location.hostname : "");

  if (isApexHost(host)) {
    return (
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY_APEX?.trim() ||
      process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ||
      ""
    );
  }

  return (
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY_WWW?.trim() ||
    process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ||
    ""
  );
}

export function turnstileConfigured(hostname?: string): boolean {
  if (typeof window === "undefined") {
    return resolveTurnstileSiteKeyServer(hostname).length > 0;
  }
  return resolveTurnstileSiteKey(hostname).length > 0;
}

/** Server: secrets for both widgets — siteverify succeeds if any matches. */
export function turnstileSecrets(): string[] {
  const keys = [
    process.env.TURNSTILE_SECRET_KEY_WWW,
    process.env.TURNSTILE_SECRET_KEY_APEX,
    process.env.TURNSTILE_SECRET_KEY,
  ];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const k of keys) {
    const v = k?.trim();
    if (!v || seen.has(v)) continue;
    seen.add(v);
    out.push(v);
  }
  return out;
}
