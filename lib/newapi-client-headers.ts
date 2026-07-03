import { readNewApiLocalUserId } from "./newapi-session-bridge";

/** Headers required by New API v1.0+ UserAuth middleware (session cookie alone is not enough). */
export function newApiUserHeaders(userId?: string | number): Record<string, string> {
  const headers: Record<string, string> = { Accept: "application/json" };
  const id = userId != null ? String(userId).trim() : readStoredUserId() || readNewApiLocalUserId() || "";
  if (id) headers["New-Api-User"] = id;
  return headers;
}

export function readStoredUserId(): string | undefined {
  if (typeof window === "undefined") return undefined;
  try {
    const raw = localStorage.getItem("spartdata_session");
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as { id?: string | number };
    const id = parsed.id != null ? String(parsed.id).trim() : "";
    return id || undefined;
  } catch {
    return undefined;
  }
}

export function parseNewApiTokenPayload(
  body: unknown
): string | null {
  if (!body || typeof body !== "object") return null;
  const b = body as { success?: boolean; data?: unknown };
  if (b.success === false || b.data == null) return null;
  const d = b.data;
  if (typeof d === "string" && d.trim()) return d.trim();
  if (d && typeof d === "object") {
    const o = d as { key?: string; access_token?: string; token?: string };
    return o.key?.trim() || o.access_token?.trim() || o.token?.trim() || null;
  }
  return null;
}
