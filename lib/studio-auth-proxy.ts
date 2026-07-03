import { SITE } from "./data";
import { serverFetch } from "./server-fetch";

const newApiBase = () =>
  process.env.NEWAPI_INTERNAL_URL?.replace(/\/$/, "") ||
  (process.env.NODE_ENV === "production"
    ? "http://127.0.0.1:3000"
    : SITE.dashboardBase.replace(/\/$/, ""));

export async function forwardNewApiGet(
  path: string,
  cookieHeader: string | null,
  query = ""
): Promise<Response> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (cookieHeader) headers.cookie = cookieHeader;
  const qs = query ? (query.startsWith("?") ? query : `?${query}`) : "";
  return serverFetch(`${newApiBase()}${path}${qs}`, {
    method: "GET",
    headers,
    cache: "no-store",
    redirect: "manual",
  });
}

export async function forwardNewApiAuth(
  path: "/api/user/register" | "/api/user/login",
  body: Record<string, unknown>,
  cookieHeader: string | null
): Promise<Response> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
  };
  if (cookieHeader) headers.cookie = cookieHeader;

  return serverFetch(`${newApiBase()}${path}`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    cache: "no-store",
  });
}

export function passThroughSetCookies(upstream: Response, response: Response) {
  const headers = upstream.headers as Headers & { getSetCookie?: () => string[] };
  const cookies = headers.getSetCookie?.() ?? [];
  const raw = cookies.length ? cookies : upstream.headers.get("set-cookie") ? [upstream.headers.get("set-cookie")!] : [];

  const isProd = process.env.NODE_ENV === "production";

  for (let cookie of raw) {
    cookie = cookie
      .replace(/;\s*Domain=[^;]*/gi, "")
      .replace(/;\s*Secure/gi, "")
      .replace(/;\s*SameSite=[^;]*/gi, "")
      .replace(/;\s*Path=[^;]*/gi, "");
    cookie += "; Path=/; SameSite=Lax";
    if (isProd) {
      cookie += "; Secure; Domain=.spartdata.com";
    }
    response.headers.append("Set-Cookie", cookie);
  }
}

/** New API UserAuth requires New-Api-User — persist id for server-side proxies. */
export function setStudioUserIdCookie(userId: string | number | undefined, response: Response) {
  const id = userId != null ? String(userId).trim() : "";
  if (!id) return;
  const isProd = process.env.NODE_ENV === "production";
  let cookie = `spart_uid=${encodeURIComponent(id)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=31536000`;
  if (isProd) cookie += "; Secure; Domain=.spartdata.com";
  response.headers.append("Set-Cookie", cookie);
}

export function clearStudioUserIdCookie(response: Response) {
  const isProd = process.env.NODE_ENV === "production";
  let cookie = "spart_uid=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0";
  if (isProd) cookie += "; Secure; Domain=.spartdata.com";
  response.headers.append("Set-Cookie", cookie);
}

export function readStudioUserIdFromCookie(cookieHeader: string | null): string | undefined {
  if (!cookieHeader) return undefined;
  const match = cookieHeader.match(/(?:^|;\s*)spart_uid=([^;]*)/);
  if (!match) return undefined;
  try {
    const id = decodeURIComponent(match[1]).trim();
    return id || undefined;
  } catch {
    return undefined;
  }
}

/** Merge session cookies from upstream Set-Cookie headers (register/login chain). */
export function mergeSessionCookies(
  existing: string | null,
  ...responses: Response[]
): string {
  const jar = new Map<string, string>();

  const ingest = (raw: string) => {
    const part = raw.split(";")[0]?.trim();
    if (!part) return;
    const eq = part.indexOf("=");
    if (eq <= 0) return;
    jar.set(part.slice(0, eq).trim(), part.slice(eq + 1).trim());
  };

  if (existing) {
    for (const pair of existing.split(";")) {
      ingest(pair.trim());
    }
  }

  for (const res of responses) {
    const headers = res.headers as Headers & { getSetCookie?: () => string[] };
    const cookies = headers.getSetCookie?.() ?? [];
    const raw = cookies.length
      ? cookies
      : res.headers.get("set-cookie")
        ? [res.headers.get("set-cookie")!]
        : [];
    for (const cookie of raw) ingest(cookie);
  }

  return Array.from(jar.entries())
    .map(([name, value]) => `${name}=${value}`)
    .join("; ");
}
