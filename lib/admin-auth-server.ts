import { ADMIN_USERNAMES } from "./admin-routes";
import { forwardNewApiUser } from "./studio-auth-server";
import { readStudioUserIdFromCookie } from "./studio-auth-proxy";

export interface NewApiSelfUser {
  id: number;
  username: string;
  email?: string;
  role?: number;
}

async function fetchSelfUser(
  cookie: string,
  userId?: string
): Promise<NewApiSelfUser | null> {
  try {
    const res = await forwardNewApiUser("/api/user/self", cookie, userId ?? "");
    if (!res.ok) return null;
    const body = await res.json();
    const user = (body?.data ?? body) as NewApiSelfUser | undefined;
    if (user?.username) return user;
  } catch {
    /* ignore */
  }
  return null;
}

/** Verify New API session — management backend: two allowlisted accounts only. */
export async function requireAdminFromRequest(
  request: Request
): Promise<NewApiSelfUser | null> {
  const cookie = request.headers.get("cookie");
  if (!cookie) return null;

  const userId = readStudioUserIdFromCookie(cookie);
  const user = await fetchSelfUser(cookie, userId);
  if (!user?.username) return null;
  if (user.role === 100) return user;
  if (ADMIN_USERNAMES.has(user.username)) return user;
  if (user.email && ADMIN_USERNAMES.has(user.email)) return user;
  return null;
}
