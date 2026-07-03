import { promises as fs } from "fs";
import path from "path";
import { computePtExpiresAt, isPtLotExpired } from "./pt-expiry";

export interface PtLot {
  id: string;
  userId: string;
  amount: number;
  remaining: number;
  grantedAt: string;
  expiresAt: string;
  source: "purchase" | "grant" | "migration";
  note?: string;
}

const DATA_DIR = path.join(process.cwd(), ".data", "pt-lots");

async function ensureDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
}

function userFile(userId: string) {
  const safe = String(userId).replace(/[^a-zA-Z0-9_-]/g, "_");
  return path.join(DATA_DIR, `${safe}.json`);
}

export async function readUserPtLots(userId: string): Promise<PtLot[]> {
  await ensureDir();
  try {
    const raw = await fs.readFile(userFile(userId), "utf-8");
    return JSON.parse(raw) as PtLot[];
  } catch {
    return [];
  }
}

async function writeUserPtLots(userId: string, lots: PtLot[]): Promise<void> {
  await ensureDir();
  await fs.writeFile(userFile(userId), JSON.stringify(lots, null, 0), "utf-8");
}

export async function grantPtLot(input: {
  userId: string;
  amount: number;
  source?: PtLot["source"];
  grantedAt?: Date;
  note?: string;
}): Promise<PtLot> {
  const grantedAt = input.grantedAt ?? new Date();
  const lot: PtLot = {
    id: `lot_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    userId: input.userId,
    amount: input.amount,
    remaining: input.amount,
    grantedAt: grantedAt.toISOString(),
    expiresAt: computePtExpiresAt(grantedAt).toISOString(),
    source: input.source ?? "purchase",
    note: input.note,
  };
  const lots = await readUserPtLots(input.userId);
  lots.unshift(lot);
  await writeUserPtLots(input.userId, lots);
  return lot;
}

/** Mark expired lots (remaining → 0). Returns count expired. */
export async function expireUserPtLots(userId: string): Promise<number> {
  const lots = await readUserPtLots(userId);
  let n = 0;
  const next = lots.map((lot) => {
    if (lot.remaining > 0 && isPtLotExpired(lot.expiresAt)) {
      n += 1;
      return { ...lot, remaining: 0, note: lot.note ?? "expired" };
    }
    return lot;
  });
  if (n > 0) await writeUserPtLots(userId, next);
  return n;
}

export async function listActivePtLots(userId: string): Promise<PtLot[]> {
  await expireUserPtLots(userId);
  return (await readUserPtLots(userId)).filter(
    (l) => l.remaining > 0 && !isPtLotExpired(l.expiresAt)
  );
}

/** FIFO by expires_at — deduct from earliest-expiring lots first. */
export async function deductPtLots(userId: string, amount: number): Promise<number> {
  await expireUserPtLots(userId);
  const lots = await readUserPtLots(userId);
  let left = amount;
  const sorted = [...lots].sort(
    (a, b) => new Date(a.expiresAt).getTime() - new Date(b.expiresAt).getTime()
  );
  for (const lot of sorted) {
    if (left <= 0) break;
    if (lot.remaining <= 0 || isPtLotExpired(lot.expiresAt)) continue;
    const take = Math.min(lot.remaining, left);
    lot.remaining -= take;
    left -= take;
  }
  await writeUserPtLots(userId, lots);
  return amount - left;
}
