/**
 * Per-account browser storage — prevents cross-user leaks (tasks, assets, likes).
 * AuthProvider sets active scope; all user data keys include :{userId} or :guest.
 */

const ACTIVE_USER_KEY = "spartdata_active_user_id";

/** Legacy keys without user suffix — purge on every auth change. */
const LEGACY_UNSCOPED_KEYS = [
  "spartdata-gen-tasks",
  "spart_asset_history",
  "spartdata-inspire-likes",
  "spart_daily_claim_date",
  "spart_daily_bonus_balance",
] as const;

let activeScope = "guest";

export function userStorageScope(userId: string | null | undefined): string {
  return userId ? String(userId) : "guest";
}

export function scopedStorageKey(base: string, userId?: string | null): string {
  const scope = userId !== undefined ? userStorageScope(userId) : activeScope;
  return `${base}:${scope}`;
}

export function getActiveUserScope(): string {
  return activeScope;
}

export function setActiveUserScope(userId: string | null | undefined) {
  activeScope = userStorageScope(userId);
  if (typeof window !== "undefined") {
    if (userId) sessionStorage.setItem(ACTIVE_USER_KEY, String(userId));
    else sessionStorage.removeItem(ACTIVE_USER_KEY);
  }
}

export function purgeLegacyUnscopedStorage() {
  if (typeof window === "undefined") return;
  for (const key of LEGACY_UNSCOPED_KEYS) {
    localStorage.removeItem(key);
    sessionStorage.removeItem(key);
  }
}

/** Notify React surfaces (creation engine, asset pages) to reload scoped data. */
export function emitUserChanged(prevId: string | null, nextId: string | null) {
  purgeLegacyUnscopedStorage();
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent("spart:user-changed", { detail: { prevId, nextId } })
  );
}

export function readLastActiveUserId(): string | null {
  if (typeof window === "undefined") return null;
  return sessionStorage.getItem(ACTIVE_USER_KEY);
}

export const USER_CHANGED_EVENT = "spart:user-changed";

export const STORAGE_BASE = {
  genTasks: "spartdata-gen-tasks",
  chatHistory: "spartdata-chat-history",
  assetHistory: "spart_asset_history",
  inspireLikes: "spartdata-inspire-likes",
  dailyClaim: "spart_daily_claim_date",
  dailyBalance: "spart_daily_bonus_balance",
} as const;
