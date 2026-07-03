/** Canonical auth entry points — New API owns login UI and session cookies. */
export const AUTH_LOGIN = "/login";
export const AUTH_REGISTER = "/register";

/** @deprecated Use goToLogin() for navigation; kept for plain hrefs without return path. */
export function authLoginUrl(nextPath?: string): string {
  return AUTH_LOGIN;
}
