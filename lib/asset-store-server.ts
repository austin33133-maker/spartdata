import { promises as fs } from "fs";
import path from "path";
import type { AssetRecord } from "./asset-history";

const DATA_DIR = path.join(process.cwd(), ".data", "assets");

async function ensureDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

function userFile(userId: string) {
  const safe = userId.replace(/[^a-zA-Z0-9_-]/g, "_");
  return path.join(DATA_DIR, `${safe}.json`);
}

export async function readUserAssets(userId: string): Promise<AssetRecord[]> {
  await ensureDir();
  try {
    const raw = await fs.readFile(userFile(userId), "utf-8");
    return JSON.parse(raw) as AssetRecord[];
  } catch {
    return [];
  }
}

export async function writeUserAssets(userId: string, records: AssetRecord[]): Promise<void> {
  await ensureDir();
  await fs.writeFile(userFile(userId), JSON.stringify(records.slice(0, 500), null, 0), "utf-8");
}

export async function appendUserAsset(userId: string, record: AssetRecord): Promise<AssetRecord[]> {
  const safe: AssetRecord = {
    ...record,
    published: false,
    authorName: undefined,
    authorId: undefined,
  };
  const list = await readUserAssets(userId);
  const next = [safe, ...list.filter((r) => r.id !== safe.id)].slice(0, 500);
  await writeUserAssets(userId, next);
  return next;
}

export async function mergeUserAssets(userId: string, incoming: AssetRecord[]): Promise<AssetRecord[]> {
  const existing = await readUserAssets(userId);
  const map = new Map<string, AssetRecord>();
  for (const r of existing) map.set(r.id, r);
  for (const raw of incoming) {
    const prev = map.get(raw.id);
    if (prev) {
      map.set(raw.id, {
        ...prev,
        ...raw,
        published: prev.published,
        authorName: prev.published ? prev.authorName : undefined,
        authorId: prev.published ? prev.authorId : undefined,
      });
    } else {
      map.set(raw.id, {
        ...raw,
        published: false,
        authorName: undefined,
        authorId: undefined,
      });
    }
  }
  const merged = Array.from(map.values()).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 500);
  await writeUserAssets(userId, merged);
  return merged;
}

export async function patchUserAsset(
  userId: string,
  assetId: string,
  patch: Partial<Pick<AssetRecord, "favorite" | "published" | "authorName" | "authorId">>
): Promise<AssetRecord[]> {
  const list = await readUserAssets(userId);
  const next = list.map((r) => (r.id === assetId ? { ...r, ...patch } : r));
  await writeUserAssets(userId, next);
  return next;
}

export async function listPublishedGallery(limit = 120): Promise<AssetRecord[]> {
  await ensureDir();
  const files = await fs.readdir(DATA_DIR).catch(() => [] as string[]);
  const published: AssetRecord[] = [];
  for (const file of files) {
    if (!file.endsWith(".json")) continue;
    try {
      const raw = await fs.readFile(path.join(DATA_DIR, file), "utf-8");
      const items = JSON.parse(raw) as AssetRecord[];
      for (const item of items) {
        if (item.published) published.push(item);
      }
    } catch {
      continue;
    }
  }
  return published.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit);
}

export async function listPublishedByAuthor(authorKey: string, limit = 60): Promise<AssetRecord[]> {
  const key = authorKey.toLowerCase();
  const all = await listPublishedGallery(500);
  return all
    .filter((item) => {
      const idMatch = item.authorId?.toLowerCase() === key;
      const slugMatch = item.authorName?.toLowerCase().replace(/\s+/g, "-") === key;
      return idMatch || slugMatch;
    })
    .slice(0, limit);
}
