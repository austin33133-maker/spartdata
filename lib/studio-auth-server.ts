import { newApiUserHeaders, parseNewApiTokenPayload } from "./newapi-client-headers";
import { serverFetch } from "./server-fetch";
import { readStudioUserIdFromCookie } from "./studio-auth-proxy";

const TOKEN_STATUS_ENABLED = 1;

function dashboardBase(): string {
  return (process.env.NEXT_PUBLIC_DASHBOARD_BASE_URL || "https://www.spartdata.com").replace(
    /\/$/,
    ""
  );
}

function newApiServerBase(): string {
  return (
    process.env.NEWAPI_INTERNAL_URL?.replace(/\/$/, "") ||
    (process.env.NODE_ENV === "production" ? "http://127.0.0.1:3000" : dashboardBase())
  );
}

function userIdFromRequest(request: Request): string | undefined {
  return readStudioUserIdFromCookie(request.headers.get("cookie"));
}

interface TokenRow {
  id: number;
  status?: number;
}

export async function forwardNewApiUser(
  path: string,
  cookie: string,
  userId: string,
  init?: RequestInit
): Promise<Response> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    cookie,
    ...newApiUserHeaders(userId),
  };
  if (init?.headers) {
    Object.assign(headers, init.headers as Record<string, string>);
  }
  return serverFetch(`${newApiServerBase()}${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });
}

async function listUserTokens(cookie: string, userId: string): Promise<TokenRow[]> {
  const res = await forwardNewApiUser("/api/token/?p=0&size=20", cookie, userId);
  if (!res.ok) return [];
  const body = await res.json().catch(() => ({}));
  const items = body?.data?.items ?? body?.data ?? [];
  if (!Array.isArray(items)) return [];
  return items
    .filter((row: TokenRow) => typeof row?.id === "number")
    .sort((a: TokenRow, b: TokenRow) => b.id - a.id);
}

async function fetchTokenKeyById(
  cookie: string,
  userId: string,
  tokenId: number
): Promise<string | null> {
  const res = await forwardNewApiUser(`/api/token/${tokenId}/key`, cookie, userId, {
    method: "POST",
  });
  if (!res.ok) return null;
  const body = await res.json().catch(() => ({}));
  const key = parseNewApiTokenPayload(body);
  if (key) return key;
  const raw = body?.data?.key;
  return typeof raw === "string" && raw.trim() ? raw.trim() : null;
}

async function createDefaultGatewayToken(cookie: string, userId: string): Promise<boolean> {
  const res = await forwardNewApiUser("/api/token/", cookie, userId, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "默认令牌",
      expired_time: -1,
      remain_quota: 0,
      unlimited_quota: true,
      model_limits_enabled: false,
    }),
  });
  if (!res.ok) return false;
  const body = await res.json().catch(() => ({}));
  return body?.success !== false;
}

function pickTokenRow(tokens: TokenRow[]): TokenRow | undefined {
  return tokens.find((row) => row.status === TOKEN_STATUS_ENABLED) ?? tokens[0];
}

/** Ensure the user has a gateway token in New API `tokens` table and return the full key. */
export async function ensureUserGatewayToken(
  cookie: string,
  userId: string
): Promise<string | null> {
  try {
    let tokens = await listUserTokens(cookie, userId);
    if (tokens.length === 0) {
      const created = await createDefaultGatewayToken(cookie, userId);
      if (!created) return null;
      tokens = await listUserTokens(cookie, userId);
    }
    const row = pickTokenRow(tokens);
    if (!row) return null;
    return fetchTokenKeyById(cookie, userId, row.id);
  } catch (err) {
    console.error("[ensureUserGatewayToken]", err);
    return null;
  }
}

export async function fetchSelfFromRequest(
  request: Request
): Promise<{ id: string; username: string; email?: string } | null> {
  const cookie = request.headers.get("cookie");
  if (!cookie) return null;
  const userId = userIdFromRequest(request);
  try {
    const res = await serverFetch(`${newApiServerBase()}/api/user/self`, {
      headers: { cookie, ...newApiUserHeaders(userId) },
      cache: "no-store",
    });
    if (!res.ok) return null;
    const data = await res.json();
    const user = data?.data ?? data;
    const id = String(user?.id ?? user?.username ?? "");
    const username = String(user?.username ?? user?.display_name ?? id);
    const email = user?.email ? String(user.email) : undefined;
    if (!id) return null;
    return { id, username, email };
  } catch {
    return null;
  }
}

export async function fetchUserTokenFromRequest(request: Request): Promise<string | null> {
  const cookie = request.headers.get("cookie");
  if (!cookie) return null;
  let userId = userIdFromRequest(request);

  if (!userId) {
    const self = await fetchSelfFromRequest(request);
    userId = self?.id;
  }
  if (!userId) return null;

  return ensureUserGatewayToken(cookie, userId);
}
