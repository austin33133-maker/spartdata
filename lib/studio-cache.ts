type Entry = { exp: number; data: unknown };

const store = new Map<string, Entry>();

export function cacheGet<T>(key: string): T | null {
  const hit = store.get(key);
  if (!hit) return null;
  if (Date.now() > hit.exp) {
    store.delete(key);
    return null;
  }
  return hit.data as T;
}

export function cacheSet(key: string, data: unknown, ttlSec: number): void {
  if (ttlSec <= 0) return;
  store.set(key, { exp: Date.now() + ttlSec * 1000, data });
}

export function cacheDel(key: string): void {
  store.delete(key);
}
