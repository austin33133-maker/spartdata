import { NextResponse } from "next/server";

import { clientIp } from "@/lib/rate-limit";
import { checkRateLimitCombined } from "@/lib/rate-limit-combined";
import { resolveRegisterIdentity } from "@/lib/register-guard";
import { registerLimits } from "@/lib/registration-policy";
import { forwardNewApiGet } from "@/lib/studio-auth-proxy";
import { verifyTurnstile } from "@/lib/turnstile-server";
import { fetchEmailVerificationEnabled } from "@/lib/register-config-server";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const enabled = await fetchEmailVerificationEnabled();
  if (!enabled) {
    return NextResponse.json(
      { success: false, message: "邮箱验证码注册未开启" },
      { status: 503 }
    );
  }

  const ip = clientIp(request);
  const { perIpHour, windowMs } = registerLimits();
  const rl = checkRateLimitCombined(`verify-email:ip:${ip}`, Math.min(perIpHour, 10), windowMs);
  if (!rl.ok) {
    return NextResponse.json(
      { success: false, message: `发送过于频繁，请 ${rl.retryAfterSec} 秒后重试` },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSec) } }
    );
  }

  let body: { email?: string; turnstileToken?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, message: "Invalid JSON" }, { status: 400 });
  }

  const turnstile = await verifyTurnstile(body.turnstileToken, ip);
  if (!turnstile.ok) {
    return NextResponse.json({ success: false, message: turnstile.error }, { status: 403 });
  }

  const identity = resolveRegisterIdentity((body.email ?? "").trim());
  if ("error" in identity) {
    return NextResponse.json({ success: false, message: identity.error }, { status: 400 });
  }

  const query = new URLSearchParams({ email: identity.email }).toString();
  const upstream = await forwardNewApiGet("/api/verification", request.headers.get("cookie"), query);
  const data = (await upstream.json().catch(() => ({}))) as { success?: boolean; message?: string };

  if (!upstream.ok || data.success === false) {
    const msg = data.message || "验证码发送失败";
    const friendly =
      msg.includes("SMTP") || msg.includes("smtp")
        ? "邮件服务未配置，请联系管理员"
        : msg.includes("already")
          ? "该邮箱已被注册"
          : msg;
    return NextResponse.json({ success: false, message: friendly }, { status: upstream.status || 400 });
  }

  return NextResponse.json({
    success: true,
    message: "验证码已发送，请查收邮件（Gmail 请同时查看「推广」和「垃圾邮件」）",
  });
}
