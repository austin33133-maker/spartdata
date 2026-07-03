import { SITE } from "./data";
import type { UserSession } from "./types";
import {
  fetchDeduped,
  fetchWithRetry,
  isBrowserOnline,
} from "./fetch-resilience";
import {
  newApiUserHeaders,
  parseNewApiTokenPayload,
  readStoredUserId,
} from "./newapi-client-headers";

/** Browser: same-origin relative paths so session cookies match the current host (www vs apex). */
function apiRoot(): string {
  if (typeof window !== "undefined") return "";
  return SITE.dashboardBase.replace(/\/$/, "");
}

export type FetchSelfResult =
  | { ok: true; user: UserSession }
  | { ok: false; reason: "unauthorized" | "network" | "invalid" | "offline" };

interface NewApiUser {
  id: number;
  username: string;
  display_name?: string;
  email?: string;
  role?: number;
  status?: number;
  quota?: number;
  used_quota?: number;
  apiKey?: string;
}

interface NewApiResponse<T = unknown> {
  success: boolean;
  message?: string;
  data?: T;
}

async function parseResponse<T>(res: Response): Promise<NewApiResponse<T>> {
  const data = (await res.json().catch(() => ({}))) as NewApiResponse<T>;
  if (!res.ok) {
    if (res.status >= 500) {
      throw new Error(data.message || "服务器暂时不可用，请稍后重试");
    }
    throw new Error(data.message || `Request failed (${res.status})`);
  }
  if (data.success === false) {
    throw new Error(
      data.message ||
        (res.url.includes("/login")
          ? "邮箱或密码错误，或账号已被禁用"
          : "请求失败，请稍后重试")
    );
  }
  return data;
}

/** Map New API user — pt display = raw quota (same as Console) */
export function mapNewApiUser(user: NewApiUser, apiKey?: string): UserSession {
  const quota = user.quota ?? 0;
  return {
    id: String(user.id),
    username: user.username,
    email: user.email || `${user.username}@spartdata.com`,
    quota,
    credits: quota,
    vipTier: user.role === 100 ? "admin" : "member",
    apiKey,
  };
}

export async function loginNewApi(
  email: string,
  password: string,
  turnstileToken?: string
): Promise<UserSession> {
  const res = await fetchWithRetry(`${apiRoot()}/api/studio/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ email, password, turnstileToken }),
  });
  const data = await parseResponse<NewApiUser>(res);
  if (!data.data) throw new Error("Invalid login response");
  let session = mapNewApiUser(data.data, data.data.apiKey);
  session = await enrichSessionFromSelf(session);
  if (!session.apiKey) {
    const token = await fetchUserToken(session.id);
    if (token) session = { ...session, apiKey: token };
  }
  return session;
}

async function enrichSessionFromSelf(session: UserSession): Promise<UserSession> {
  const selfResult = await fetchSelfNewApi(session.id);
  if (!selfResult.ok) return session;
  const self = selfResult.user;
  return {
    ...session,
    quota: self.quota,
    credits: self.credits,
    email: self.email,
    vipTier: self.vipTier,
    apiKey: self.apiKey || session.apiKey,
  };
}

export async function registerNewApi(
  email: string,
  password: string,
  turnstileToken?: string,
  website = "",
  verificationCode?: string
): Promise<UserSession> {
  const res = await fetchWithRetry(`${apiRoot()}/api/studio/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({
      email: email.trim().toLowerCase(),
      password,
      turnstileToken,
      website,
      verificationCode: verificationCode?.trim() || undefined,
    }),
  });
  const data = await parseResponse<NewApiUser>(res);
  if (data.data) {
    let session = mapNewApiUser(data.data, data.data.apiKey);
    session = await enrichSessionFromSelf(session);
    if (!session.apiKey) {
      const token = await fetchUserToken(session.id);
      if (token) session = { ...session, apiKey: token };
    }
    return session;
  }
  const selfResult = await fetchSelfNewApi();
  if (!selfResult.ok) throw new Error("注册成功，请登录");
  const self = selfResult.user;
  const token = await fetchUserToken(self.id);
  return token ? { ...self, apiKey: token } : self;
}

export async function fetchSelfNewApi(userId?: string): Promise<FetchSelfResult> {
  if (typeof window !== "undefined" && !isBrowserOnline()) {
    return { ok: false, reason: "offline" };
  }

  const id = userId || readStoredUserId();
  const dedupeKey = `self:${id || "cookie"}`;

  try {
    const res = await fetchDeduped(
      dedupeKey,
      `${apiRoot()}/api/user/self`,
      {
        credentials: "include",
        cache: "no-store",
        headers: newApiUserHeaders(id),
      }
    );
    if (res.status === 401) return { ok: false, reason: "unauthorized" };
    const data = (await res.json().catch(() => ({}))) as NewApiResponse<NewApiUser>;
    if (!res.ok || data.success === false || !data.data?.id) {
      return { ok: false, reason: "invalid" };
    }
    return { ok: true, user: mapNewApiUser(data.data) };
  } catch {
    return { ok: false, reason: "network" };
  }
}

export async function fetchUserToken(userId?: string): Promise<string | null> {
  if (typeof window !== "undefined" && !isBrowserOnline()) return null;

  try {
    const id = userId || readStoredUserId();
    const res = await fetchWithRetry(`${apiRoot()}/api/studio/auth/token`, {
      credentials: "include",
      cache: "no-store",
      headers: newApiUserHeaders(id),
    });
    if (res.status === 401 || res.status === 404) return null;
    const body = await res.json().catch(() => ({}));
    return parseNewApiTokenPayload(body);
  } catch {
    return null;
  }
}

export async function logoutNewApi(): Promise<void> {
  await fetch(`${apiRoot()}/api/user/logout`, {
    method: "GET",
    credentials: "include",
  }).catch(() => undefined);
}

/** Claim daily 20 pt via Studio → New API checkin (safe to call every page load). */
export async function claimDailyCheckinClient(userId?: string): Promise<{
  claimed: boolean;
  quota?: number;
  quotaAwarded?: number;
} | null> {
  if (typeof window !== "undefined" && !isBrowserOnline()) return null;

  try {
    const res = await fetchWithRetry(
      `${apiRoot()}/api/studio/auth/checkin`,
      {
        method: "POST",
        credentials: "include",
        cache: "no-store",
        headers: newApiUserHeaders(userId),
      },
      { retries: 2, timeoutMs: 10_000 }
    );
    if (res.status === 401) return null;
    const body = await res.json().catch(() => ({}));
    if (body?.success === false) return null;
    const data = body?.data ?? {};
    return {
      claimed: !!data.claimed,
      quota: typeof data.quota === "number" ? data.quota : undefined,
      quotaAwarded: typeof data.quotaAwarded === "number" ? data.quotaAwarded : undefined,
    };
  } catch {
    return null;
  }
}
