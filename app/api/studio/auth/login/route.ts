import { NextResponse } from "next/server";

import { clientIp } from "@/lib/rate-limit";
import { checkRateLimitCombined } from "@/lib/rate-limit-combined";
import { loginLimits } from "@/lib/registration-policy";
import { resolveLoginIdentifier } from "@/lib/register-guard";
import {
  forwardNewApiAuth,
  mergeSessionCookies,
  passThroughSetCookies,
  setStudioUserIdCookie,
} from "@/lib/studio-auth-proxy";
import { enrichStudioAuthData } from "@/lib/studio-checkin-server";
import { verifyTurnstile } from "@/lib/turnstile-server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const ip = clientIp(request);
    const { perIp, windowMs } = loginLimits();

    const rl = checkRateLimitCombined(`login:ip:${ip}`, perIp, windowMs);
    if (!rl.ok) {
      return NextResponse.json(
        { success: false, message: `登录尝试过多，请 ${rl.retryAfterSec} 秒后重试` },
        { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
      );
    }

    let body: { username?: string; email?: string; password?: string; turnstileToken?: string };
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ success: false, message: "Invalid JSON" }, { status: 400 });
    }

    if (body.turnstileToken?.trim()) {
      const turnstile = await verifyTurnstile(body.turnstileToken, ip);
      if (!turnstile.ok) {
        return NextResponse.json({ success: false, message: turnstile.error }, { status: 403 });
      }
    }

    const ident = resolveLoginIdentifier(body.email ?? body.username ?? "");
    if (!ident || !body.password) {
      return NextResponse.json({ success: false, message: "请输入邮箱和密码" }, { status: 400 });
    }

    let upstream: Response;
    try {
      upstream = await forwardNewApiAuth(
        "/api/user/login",
        { username: ident, password: body.password },
        request.headers.get("cookie")
      );
    } catch {
      return NextResponse.json(
        { success: false, message: "登录服务暂时不可用，请稍后重试" },
        { status: 502 }
      );
    }

    const data = (await upstream.json().catch(() => ({}))) as {
      success?: boolean;
      message?: string;
      data?: { id?: number; apiKey?: string; [key: string]: unknown };
    };

    if (upstream.status >= 500) {
      return NextResponse.json(
        { success: false, message: data.message || "登录服务暂时不可用，请稍后重试" },
        { status: 502 }
      );
    }

    if (data.success !== false && data.data?.id != null) {
      const userId = String(data.data.id);
      const sessionCookie = mergeSessionCookies(request.headers.get("cookie"), upstream);
      try {
        data.data = (await enrichStudioAuthData(
          sessionCookie,
          userId,
          data.data as Record<string, unknown>
        )) as typeof data.data;
      } catch (err) {
        console.error("[studio/auth/login] enrich failed:", err);
      }
    }

    const res = NextResponse.json(data, { status: upstream.status >= 400 ? upstream.status : 200 });
    passThroughSetCookies(upstream, res);
    if (data.success !== false && data.data?.id != null) {
      setStudioUserIdCookie(data.data.id, res);
    }
    return res;
  } catch (err) {
    console.error("[studio/auth/login]", err);
    return NextResponse.json(
      { success: false, message: "登录服务暂时不可用，请稍后重试" },
      { status: 500 }
    );
  }
}
