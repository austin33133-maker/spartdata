/** Cloudflare Turnstile verification. */

import { turnstileSecrets } from "./turnstile-config";

async function verifyWithSecret(
  secret: string,
  token: string,
  remoteIp: string
): Promise<boolean> {
  const body = new URLSearchParams({
    secret,
    response: token,
    remoteip: remoteIp,
  });

  const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  const data = (await res.json().catch(() => ({}))) as { success?: boolean };
  return data.success === true;
}

export async function verifyTurnstile(
  token: string | undefined,
  remoteIp: string,
  options?: { required?: boolean }
): Promise<{ ok: boolean; error?: string }> {
  const required = options?.required !== false;
  const strict =
    process.env.NODE_ENV === "production" &&
    process.env.REGISTRATION_STRICT === "1";

  const secrets = turnstileSecrets();

  if (secrets.length === 0) {
    if (strict && required) {
      return { ok: false, error: "注册功能维护中，请稍后再试" };
    }
    return { ok: true };
  }

  if (!token?.trim()) {
    if (!required) return { ok: true };
    return { ok: false, error: "请完成人机验证" };
  }

  for (const secret of secrets) {
    if (await verifyWithSecret(secret, token.trim(), remoteIp)) {
      return { ok: true };
    }
  }

  return { ok: false, error: "人机验证失败，请重试" };
}
