import { PT_EXPIRY_DAYS, LEGAL } from "./legal-config";

export { PT_EXPIRY_DAYS };

export function ptExpiryLabelJa(): string {
  return LEGAL.ptExpiry;
}

/** expires_at = granted_at + 180 calendar days (fixed — legal requirement). */
export function computePtExpiresAt(grantedAt: Date = new Date()): Date {
  const d = new Date(grantedAt);
  d.setUTCDate(d.getUTCDate() + PT_EXPIRY_DAYS);
  return d;
}

export function formatPtExpiryDate(iso: string, locale = "ja-JP"): string {
  try {
    return new Date(iso).toLocaleDateString(locale, {
      year: "numeric",
      month: "short",
      day: "numeric",
      timeZone: "Asia/Tokyo",
    });
  } catch {
    return iso;
  }
}

export function isPtLotExpired(expiresAt: string, now = Date.now()): boolean {
  return new Date(expiresAt).getTime() <= now;
}
