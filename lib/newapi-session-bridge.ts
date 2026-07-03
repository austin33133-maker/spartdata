import type { UserSession } from "./types";

/** Shape expected by New API SPA (localStorage key `user`). */
export interface NewApiLocalUser {
  id: number;
  username?: string;
  display_name?: string;
  email?: string;
  role?: number;
  status?: number;
  group?: string;
}

export function toNewApiLocalUser(session: UserSession): NewApiLocalUser {
  const role = session.vipTier === "admin" ? 100 : 1;
  return {
    id: Number(session.id),
    username: session.username || session.email,
    display_name: session.email || session.username,
    email: session.email,
    role,
    status: 1,
    group: "default",
  };
}

/** Keep New API console SPA in sync with Studio session (one account). */
export function syncNewApiLocalUser(session: UserSession | null | undefined): void {
  if (typeof window === "undefined" || !session?.id) return;
  try {
    localStorage.setItem("user", JSON.stringify(toNewApiLocalUser(session)));
  } catch {
    /* ignore quota / private mode */
  }
}

export function clearNewApiLocalUser(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem("user");
  } catch {
    /* ignore */
  }
}

export function readNewApiLocalUserId(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = localStorage.getItem("user");
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as { id?: number | string };
    const id = parsed?.id != null ? String(parsed.id).trim() : "";
    return id || undefined;
  } catch {
    return undefined;
  }
}
