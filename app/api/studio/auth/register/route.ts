import { NextResponse } from "next/server";

import { clientIp } from "@/lib/rate-limit";

import { checkRateLimitCombined } from "@/lib/rate-limit-combined";

import {
  normalizeRegisterPayload,
  resolveRegisterIdentity,
  validateHoneypot,
  validatePassword,
} from "@/lib/register-guard";

import {

  ipSubnet,

  registerLimits,

  registrationBlockReason,

} from "@/lib/registration-policy";

import {
  forwardNewApiAuth,
  mergeSessionCookies,
  passThroughSetCookies,
  setStudioUserIdCookie,
} from "@/lib/studio-auth-proxy";
import { enrichStudioAuthData } from "@/lib/studio-checkin-server";

import { verifyTurnstile } from "@/lib/turnstile-server";
import { fetchEmailVerificationEnabled } from "@/lib/register-config-server";



export const dynamic = "force-dynamic";



export async function POST(request: Request) {

  const blocked = registrationBlockReason();

  if (blocked) {

    return NextResponse.json({ success: false, message: blocked }, { status: 503 });

  }



  const ip = clientIp(request);

  const { perIpHour, perSubnetHour, windowMs } = registerLimits();



  const ipRl = checkRateLimitCombined(`register:ip:${ip}`, perIpHour, windowMs);

  if (!ipRl.ok) {

    return NextResponse.json(

      { success: false, message: `注册过于频繁，请 ${ipRl.retryAfterSec} 秒后重试` },

      { status: 429, headers: { "Retry-After": String(ipRl.retryAfterSec) } }

    );

  }



  const subnetRl = checkRateLimitCombined(

    `register:subnet:${ipSubnet(ip)}`,

    perSubnetHour,

    windowMs

  );

  if (!subnetRl.ok) {

    return NextResponse.json(

      { success: false, message: "当前网络注册过多，请稍后再试" },

      { status: 429, headers: { "Retry-After": String(subnetRl.retryAfterSec) } }

    );

  }



  let body: {

    username?: string;

    password?: string;

    email?: string;

    verificationCode?: string;

    turnstileToken?: string;

    website?: string;

  };

  try {

    body = await request.json();

  } catch {

    return NextResponse.json({ success: false, message: "Invalid JSON" }, { status: 400 });

  }



  const honeypotErr = validateHoneypot(body.website);

  if (honeypotErr) {

    return NextResponse.json({ success: false, message: honeypotErr }, { status: 400 });

  }



  const rawEmail = (body.email ?? body.username ?? "").trim();
  const password = body.password ?? "";

  const identity = resolveRegisterIdentity(rawEmail);
  if ("error" in identity) {
    return NextResponse.json({ success: false, message: identity.error }, { status: 400 });
  }

  const passErr = validatePassword(password);
  if (passErr) {
    return NextResponse.json({ success: false, message: passErr }, { status: 400 });
  }

  const emailVerification = await fetchEmailVerificationEnabled();
  const verificationCode = body.verificationCode?.trim() ?? "";
  if (emailVerification && !verificationCode) {
    return NextResponse.json({ success: false, message: "请填写邮箱验证码" }, { status: 400 });
  }

  const skipTurnstile = emailVerification && verificationCode.length > 0;
  if (!skipTurnstile) {
    const turnstile = await verifyTurnstile(body.turnstileToken, ip);
    if (!turnstile.ok) {
      return NextResponse.json({ success: false, message: turnstile.error }, { status: 403 });
    }
  }

  const payload = normalizeRegisterPayload({
    username: identity.username,
    password,
    email: identity.email,
  });



  const upstream = await forwardNewApiAuth(
    "/api/user/register",
    {
      username: payload.username,
      password: payload.password,
      password2: payload.password,
      email: payload.email,
      ...(verificationCode ? { verification_code: verificationCode } : {}),
    },
    request.headers.get("cookie")
  );

  const data = (await upstream.json().catch(() => ({}))) as {
    success?: boolean;
    message?: string;
  };

  if (!upstream.ok || data.success === false) {
    const res = NextResponse.json(data, { status: upstream.status });
    passThroughSetCookies(upstream, res);
    return res;
  }

  // Turnstile tokens are single-use — auto-login here instead of a second client verify.
  const loginUpstream = await forwardNewApiAuth(
    "/api/user/login",
    { username: payload.username, password: payload.password },
    request.headers.get("cookie")
  );

  const loginData = (await loginUpstream.json().catch(() => ({}))) as {
    success?: boolean;
    data?: { id?: number; apiKey?: string; [key: string]: unknown };
  };

  if (loginData.success !== false && loginData.data?.id != null) {
    const userId = String(loginData.data.id);
    const sessionCookie = mergeSessionCookies(
      request.headers.get("cookie"),
      upstream,
      loginUpstream
    );
    loginData.data = (await enrichStudioAuthData(
      sessionCookie,
      userId,
      loginData.data as Record<string, unknown>
    )) as typeof loginData.data;
  }

  const res = NextResponse.json(loginData, { status: loginUpstream.status });
  passThroughSetCookies(upstream, res);
  passThroughSetCookies(loginUpstream, res);
  if (loginData.success !== false && loginData.data?.id != null) {
    setStudioUserIdCookie(loginData.data.id, res);
  }
  return res;
}


