import { scopedStorageKey, STORAGE_BASE } from "@/lib/user-scoped-storage";

function likesKey() {
  return scopedStorageKey(STORAGE_BASE.inspireLikes);
}

export function readLikedIds(): Set<string> {
  if (typeof window === "undefined") return new Set();
  try {
    const raw = localStorage.getItem(likesKey());
    return raw ? new Set(JSON.parse(raw) as string[]) : new Set();
  } catch {
    return new Set();
  }
}

export function persistLike(id: string, liked: boolean) {
  const ids = readLikedIds();
  if (liked) ids.add(id);
  else ids.delete(id);
  localStorage.setItem(likesKey(), JSON.stringify(Array.from(ids)));
}

export function isWorkLiked(id: string): boolean {
  return readLikedIds().has(id);
}
