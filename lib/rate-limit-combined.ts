import { execFileSync } from "node:child_process";
import { checkRateLimit, type RateLimitResult } from "@/lib/rate-limit";

const SCRIPT =
  process.env.REDIS_RATE_LIMIT_SCRIPT ||
  "/opt/spartdata-web/deploy/redis-rate-limit.py";

function redisLimit(key: string, limit: number, windowSec: number): RateLimitResult | null {
  try {
    const out = execFileSync(
      "python3",
      [SCRIPT, `spart:rl:${key}`, String(limit), String(windowSec)],
      {
        encoding: "utf8",
        timeout: 3000,
        env: {
          ...process.env,
          REDIS_URL: process.env.REDIS_URL || "redis://127.0.0.1:6379/2",
        },
      }
    );
    const data = JSON.parse(out.trim()) as RateLimitResult & { fallback?: boolean };
    if (data.fallback) return null;
    return { ok: data.ok, retryAfterSec: data.retryAfterSec || 0 };
  } catch {
    return null;
  }
}

/** Redis when available, else in-process memory (single PM2 instance). */
export function checkRateLimitCombined(
  key: string,
  limit: number,
  windowMs: number
): RateLimitResult {
  const windowSec = Math.max(1, Math.ceil(windowMs / 1000));
  const fromRedis = redisLimit(key, limit, windowSec);
  if (fromRedis) return fromRedis;
  return checkRateLimit(key, limit, windowMs);
}
