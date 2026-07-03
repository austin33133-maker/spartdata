#!/usr/bin/env node
/** Daily cron: expire pt lots past expires_at. Run on app server. */
import { readdir, readFile, writeFile, mkdir } from "fs/promises";
import { join } from "path";

const DATA_DIR = join(process.cwd(), ".data", "pt-lots");

async function main() {
  await mkdir(DATA_DIR, { recursive: true });
  const files = await readdir(DATA_DIR);
  let expired = 0;
  const now = Date.now();
  for (const file of files) {
    if (!file.endsWith(".json")) continue;
    const raw = await readFile(join(DATA_DIR, file), "utf8");
    const lots = JSON.parse(raw);
    let changed = false;
    for (const lot of lots) {
      if (lot.remaining > 0 && new Date(lot.expiresAt).getTime() <= now) {
        lot.remaining = 0;
        lot.note = lot.note || "expired";
        expired += 1;
        changed = true;
      }
    }
    if (changed) await writeFile(join(DATA_DIR, file), JSON.stringify(lots));
  }
  console.log(`expired lots: ${expired}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
