import { DAILY_BONUS_QUOTA } from "./quota";
import { readStudioUserIdFromCookie } from "./studio-auth-proxy";
import { ensureUserGatewayToken, forwardNewApiUser } from "./studio-auth-server";

export interface DailyCheckinResult {
  claimed: boolean;
  quotaAwarded?: number;
  message?: string;
}

interface SelfUser {
  id: number;
  quota?: number;
}

async function fetchSelfUser(cookie: string, userId: string): Promise<SelfUser | null> {
  const res = await forwardNewApiUser("/api/user/self", cookie, userId);
  if (!res.ok) return null;
  const body = await res.json().catch(() => ({}));
  const user = body?.data ?? body;
  if (user?.id == null) return null;
  return user as SelfUser;
}

/** POST /api/user/checkin — idempotent; already checked in today is not an error. */
export async function performDailyCheckin(
  cookie: string,
  userId: string
): Promise<DailyCheckinResult> {
  try {
    const res = await forwardNewApiUser("/api/user/checkin", cookie, userId, {
      method: "POST",
    });
    const body = await res.json().catch(() => ({}));
    if (body?.success === true) {
      const awarded = Number(body?.data?.quota_awarded);
      return {
        claimed: true,
        quotaAwarded: Number.isFinite(awarded) ? awarded : DAILY_BONUS_QUOTA,
        message: typeof body?.message === "string" ? body.message : undefined,
      };
    }
    const message = typeof body?.message === "string" ? body.message : "";
    if (/已签到|already/i.test(message)) {
      return { claimed: false, message };
    }
    if (/未启用|disabled/i.test(message)) {
      return { claimed: false, message };
    }
    return { claimed: false, message: message || undefined };
  } catch {
    return { claimed: false };
  }
}

/** Gateway token + daily check-in + fresh quota for login/register/oauth payloads. */
export async function enrichStudioAuthData(
  cookie: string,
  userId: string,
  data: Record<string, unknown>
): Promise<Record<string, unknown>> {
  const apiKey = await ensureUserGatewayToken(cookie, userId);
  const checkin = await performDailyCheckin(cookie, userId);
  const self = await fetchSelfUser(cookie, userId);
  return {
    ...data,
    ...(apiKey ? { apiKey } : {}),
    ...(self?.quota != null ? { quota: self.quota } : {}),
    dailyCheckin: checkin,
  };
}

export async function checkinFromRequest(request: Request): Promise<{
  checkin: DailyCheckinResult;
  quota?: number;
}> {
  const cookie = request.headers.get("cookie");
  if (!cookie) {
    return { checkin: { claimed: false, message: "未登录" } };
  }
  let userId = readStudioUserIdFromCookie(cookie);
  if (!userId) {
    const self = await fetchSelfUser(cookie, "");
    userId = self?.id != null ? String(self.id) : undefined;
  }
  if (!userId) {
    return { checkin: { claimed: false, message: "未登录" } };
  }

  const checkin = await performDailyCheckin(cookie, userId);
  const self = await fetchSelfUser(cookie, userId);
  return { checkin, quota: self?.quota };
}
