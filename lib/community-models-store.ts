import { promises as fs } from "fs";
import path from "path";
import type { ModelItem } from "@/lib/types";

const DATA_DIR = path.join(process.cwd(), ".data", "community-models");

export interface PublishedCommunityModel {
  id: string;
  userId: string;
  authorName: string;
  name: string;
  type: "lora" | "workflow";
  description: string;
  triggerWords?: string;
  baseModel: string;
  cover: string;
  publishedAt: string;
  likes: number;
  downloads: number;
}

async function ensureDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

function indexFile() {
  return path.join(DATA_DIR, "index.json");
}

async function readIndex(): Promise<PublishedCommunityModel[]> {
  await ensureDir();
  try {
    const raw = await fs.readFile(indexFile(), "utf-8");
    return JSON.parse(raw) as PublishedCommunityModel[];
  } catch {
    return [];
  }
}

async function writeIndex(items: PublishedCommunityModel[]) {
  await ensureDir();
  await fs.writeFile(indexFile(), JSON.stringify(items.slice(0, 500), null, 0), "utf-8");
}

export async function listCommunityModels(limit = 100): Promise<PublishedCommunityModel[]> {
  const items = await readIndex();
  return items.slice(0, limit);
}

export async function publishCommunityModel(
  userId: string,
  authorName: string,
  input: {
    name: string;
    type: "lora" | "workflow";
    description: string;
    triggerWords?: string;
    baseModel?: string;
    cover?: string;
  }
): Promise<PublishedCommunityModel> {
  const entry: PublishedCommunityModel = {
    id: `ugc-${Date.now()}`,
    userId,
    authorName,
    name: input.name.trim(),
    type: input.type,
    description: input.description.trim(),
    triggerWords: input.triggerWords?.trim(),
    baseModel: input.baseModel || "flux-2-pro",
    cover:
      input.cover ||
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&h=500&fit=crop",
    publishedAt: new Date().toISOString(),
    likes: 0,
    downloads: 0,
  };

  const items = await readIndex();
  await writeIndex([entry, ...items]);
  return entry;
}

export function toModelItem(m: PublishedCommunityModel): ModelItem {
  return {
    id: m.id,
    name: m.name,
    type: m.type === "workflow" ? "workflow" : "lora",
    author: m.authorName,
    authorId: m.userId,
    cover: m.cover,
    baseModel: m.baseModel,
    triggerWords: m.triggerWords,
    description: m.description,
    usage: "0",
    downloads: m.downloads,
    likes: m.likes,
    rating: 4.5,
    tags: m.type === "lora" ? ["LoRA", "社区"] : ["工作流", "社区"],
    featured: false,
  };
}

export async function listCommunityModelItems(limit = 50): Promise<ModelItem[]> {
  const rows = await listCommunityModels(limit);
  return rows.map(toModelItem);
}

export async function listCommunityModelsByUser(userKey: string, limit = 30): Promise<ModelItem[]> {
  const key = userKey.toLowerCase();
  const rows = await listCommunityModels(200);
  return rows
    .filter(
      (m) =>
        m.userId.toLowerCase() === key ||
        m.authorName.toLowerCase().replace(/\s+/g, "-") === key
    )
    .slice(0, limit)
    .map(toModelItem);
}
