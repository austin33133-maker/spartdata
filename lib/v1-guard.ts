import { createHash } from "node:crypto";
import { clientIp } from "@/lib/rate-limit";
import { checkRateLimitCombined } from "@/lib/rate-limit-combined";
import { v1ApiLimits } from "@/lib/registration-policy";

const BLOCKED_KEY_PREFIXES = ["sk-test", "test-", "demo-"];

export function extractBearerKey(authHeader: string | null): string {
  return authHeader?.replace(/^Bearer\s+/i, "").trim() || "";
}

export function validateApiKey(key: string): string | null {
  if (!key) return "Authorization Bearer token required";
  if (key.length < 8) return "Invalid API key";
  const lower = key.toLowerCase();
  for (const p of BLOCKED_KEY_PREFIXES) {
    if (lower.startsWith(p)) return "Invalid API key";
  }
  return null;
}

export function checkV1RateLimit(request: Request, apiKey: string) {
  const ip = clientIp(request);
  const { perKeyMinute, perIpMinute, windowMs } = v1ApiLimits();
  const keyHash = createHash("sha256").update(apiKey).digest("hex").slice(0, 16);

  const ipRl = checkRateLimitCombined(`v1:ip:${ip}`, perIpMinute, windowMs);
  if (!ipRl.ok) {
    return { ok: false as const, retryAfterSec: ipRl.retryAfterSec, scope: "ip" as const };
  }

  const keyRl = checkRateLimitCombined(`v1:key:${keyHash}`, perKeyMinute, windowMs);
  if (!keyRl.ok) {
    return { ok: false as const, retryAfterSec: keyRl.retryAfterSec, scope: "key" as const };
  }

  return { ok: true as const };
}
