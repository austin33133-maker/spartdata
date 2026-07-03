const COOKIE = "spart_return";
const MAX_AGE_SEC = 600;

/** Remember where to send the user after New API login (same-site cookie, Meta-style). */
export function setAuthReturnPath(path: string) {
  if (typeof document === "undefined" || !path.startsWith("/")) return;
  document.cookie = `${COOKIE}=${encodeURIComponent(path)}; path=/; max-age=${MAX_AGE_SEC}; SameSite=Lax`;
}

export function consumeAuthReturnPath(): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${COOKIE}=([^;]*)`));
  if (!match) return null;
  document.cookie = `${COOKIE}=; path=/; max-age=0; SameSite=Lax`;
  try {
    const path = decodeURIComponent(match[1]);
    return path.startsWith("/") ? path : null;
  } catch {
    return null;
  }
}

/** Open Studio auth modal (LibLib-style — no full-page redirect). */
export function goToLogin(nextPath?: string) {
  if (typeof window === "undefined") return;
  if (nextPath) setAuthReturnPath(nextPath);
  window.dispatchEvent(
    new CustomEvent("spart:auth-open", { detail: { mode: "login", nextPath } })
  );
}

/** Open register tab in Studio auth modal. */
export function goToRegister(nextPath?: string) {
  if (typeof window === "undefined") return;
  if (nextPath) setAuthReturnPath(nextPath);
  window.dispatchEvent(
    new CustomEvent("spart:auth-open", { detail: { mode: "register", nextPath } })
  );
}
