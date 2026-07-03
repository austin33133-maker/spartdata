import {
  scopedStorageKey,
  STORAGE_BASE,
} from "./user-scoped-storage";
import { fetchWithRetry } from "./fetch-resilience";

export interface AssetRecord {
  id: string;
  type: "image" | "video";
  url: string;
  prompt: string;
  model: string;
  createdAt: string;
  favorite?: boolean;
  source?: "generator" | "app" | "webui";
  toolId?: string;
  published?: boolean;
  authorName?: string;
  authorId?: string;
}

function storageKey() {
  return scopedStorageKey(STORAGE_BASE.assetHistory);
}

export function loadAssetHistoryLocal(): AssetRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(storageKey());
    if (!raw) return [];
    return JSON.parse(raw) as AssetRecord[];
  } catch {
    return [];
  }
}

function saveLocal(list: AssetRecord[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem(storageKey(), JSON.stringify(list.slice(0, 200)));
}

export function findAssetByUrl(url: string): AssetRecord | undefined {
  return loadAssetHistoryLocal().find((r) => r.url === url);
}

export function findAssetById(id: string): AssetRecord | undefined {
  return loadAssetHistoryLocal().find((r) => r.id === id);
}

export function loadAssetHistory(): AssetRecord[] {
  return loadAssetHistoryLocal();
}

/** Persist to server first (source of truth), then mirror to local cache. */
export async function saveAssetRecord(
  record: Omit<AssetRecord, "id" | "createdAt"> & { id?: string }
): Promise<AssetRecord> {
  const entry: AssetRecord = {
    id: record.id || `asset-${Date.now()}`,
    createdAt: new Date().toISOString(),
    ...record,
  };

  try {
    const res = await fetchWithRetry("/api/studio/assets", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(entry),
    }, { timeoutMs: 12_000, retries: 2 });
    if (res.ok) {
      const data = await res.json();
      const saved = (data.item || entry) as AssetRecord;
      const items = (data.items || [saved, ...loadAssetHistoryLocal()]) as AssetRecord[];
      saveLocal(items.slice(0, 200));
      return saved;
    }
  } catch {
    /* offline — cache locally */
  }

  const list = loadAssetHistoryLocal();
  saveLocal([entry, ...list.filter((r) => r.id !== entry.id)]);
  return entry;
}

/** Merge cloud assets into local cache (call after login). */
export async function syncAssetHistoryFromServer(): Promise<AssetRecord[]> {
  try {
    const res = await fetchWithRetry("/api/studio/assets", {
      credentials: "include",
      cache: "no-store",
    }, { timeoutMs: 12_000, retries: 2 });
    if (!res.ok) return loadAssetHistoryLocal();
    const data = await res.json();
    const remote = (data.items || []) as AssetRecord[];
    const local = loadAssetHistoryLocal();
    const map = new Map<string, AssetRecord>();
    for (const r of remote) map.set(r.id, r);
    for (const r of local) {
      if (!map.has(r.id)) map.set(r.id, r);
    }
    const merged = Array.from(map.values())
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 200);
    saveLocal(merged);
    const localOnly = local.filter((r) => !remote.some((x) => x.id === r.id));
    if (localOnly.length > 0) {
      await fetch("/api/studio/assets", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "merge", items: localOnly }),
      });
    }
    return merged;
  } catch {
    return loadAssetHistoryLocal();
  }
}

export function toggleAssetFavorite(id: string) {
  const list = loadAssetHistoryLocal().map((r) =>
    r.id === id ? { ...r, favorite: !r.favorite } : r
  );
  saveLocal(list);
  void patchAssetRemote(id, { favorite: list.find((r) => r.id === id)?.favorite });
  return list;
}

export async function patchAssetRemote(
  id: string,
  patch: Partial<Pick<AssetRecord, "favorite" | "published" | "authorName" | "authorId">> & {
    confirmPublish?: boolean;
  }
): Promise<void> {
  try {
    const { confirmPublish, ...fields } = patch;
    const res = await fetch("/api/studio/assets", {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        ...fields,
        ...(fields.published === true ? { confirmPublish: true } : {}),
      }),
    });
    if (res.ok) {
      const data = await res.json();
      const items = (data.items || []) as AssetRecord[];
      if (items.length) saveLocal(items.slice(0, 200));
    }
  } catch {
    /* offline */
  }
}

export async function setAssetPublished(
  id: string,
  published: boolean,
  authorName?: string,
  authorId?: string
) {
  const list = loadAssetHistoryLocal().map((r) =>
    r.id === id
      ? { ...r, published, authorName: authorName ?? r.authorName, authorId: authorId ?? r.authorId }
      : r
  );
  saveLocal(list);
  await patchAssetRemote(id, { published, authorName, authorId });
  return list;
}

export async function removeAssetRecord(id: string): Promise<AssetRecord | null> {
  const prev = loadAssetHistoryLocal().find((r) => r.id === id);
  if (!prev) return null;
  const list = loadAssetHistoryLocal().filter((r) => r.id !== id);
  saveLocal(list);
  try {
    await fetch("/api/studio/assets", {
      method: "DELETE",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
  } catch {
    /* offline */
  }
  return prev;
}

export function restoreAssetRecord(record: AssetRecord) {
  const list = loadAssetHistoryLocal();
  saveLocal([record, ...list.filter((r) => r.id !== record.id)]);
  void fetch("/api/studio/assets", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(record),
  });
}

export function filterAssetHistory(
  list: AssetRecord[],
  opts: { type?: string; start?: string; end?: string; favoritesOnly?: boolean }
): AssetRecord[] {
  return list.filter((item) => {
    if (opts.type && opts.type !== "全部" && opts.type !== "all" && opts.type !== "All" && opts.type !== "すべて") {
      const map: Record<string, AssetRecord["type"]> = {
        图像: "image",
        视频: "video",
        画像: "image",
        動画: "video",
        Images: "image",
        Videos: "video",
        image: "image",
        video: "video",
      };
      if (map[opts.type] && item.type !== map[opts.type]) return false;
    }
    if (opts.favoritesOnly && !item.favorite) return false;
    const day = item.createdAt.slice(0, 10);
    if (opts.start && day < opts.start) return false;
    if (opts.end && day > opts.end) return false;
    return true;
  });
}
