/**
 * Convert public/showcase/*.png → *.webp (quality 82, max width 1280).
 * Run: npm run showcase:optimize
 */
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const SHOWCASE_DIR = path.join(process.cwd(), "public", "showcase");
const MAX_WIDTH = 1280;
const WEBP_QUALITY = 82;

async function main() {
  const files = await fs.readdir(SHOWCASE_DIR);
  const pngs = files.filter((f) => f.endsWith(".png")).sort();
  if (pngs.length === 0) {
    console.log("No PNG files in public/showcase/");
    return;
  }

  let totalPng = 0;
  let totalWebp = 0;
  let converted = 0;
  let skipped = 0;

  for (const file of pngs) {
    const id = file.replace(/\.png$/, "");
    const pngPath = path.join(SHOWCASE_DIR, file);
    const webpPath = path.join(SHOWCASE_DIR, `${id}.webp`);
    const pngStat = await fs.stat(pngPath);

    try {
      const webpStat = await fs.stat(webpPath);
      if (webpStat.mtimeMs >= pngStat.mtimeMs) {
        skipped += 1;
        totalPng += pngStat.size;
        totalWebp += webpStat.size;
        continue;
      }
    } catch {
      /* webp missing — convert */
    }

    const buf = await sharp(pngPath)
      .resize({ width: MAX_WIDTH, withoutEnlargement: true })
      .webp({ quality: WEBP_QUALITY, effort: 4 })
      .toBuffer();
    await fs.writeFile(webpPath, buf);
    converted += 1;
    totalPng += pngStat.size;
    totalWebp += buf.length;
    const pct = Math.round((1 - buf.length / pngStat.size) * 100);
    console.log(`${id}: ${(pngStat.size / 1024).toFixed(0)}KB → ${(buf.length / 1024).toFixed(0)}KB (−${pct}%)`);
  }

  const saved = totalPng - totalWebp;
  console.log(
    `\nDone: ${converted} converted, ${skipped} up-to-date, ${pngs.length} PNG total`
  );
  if (totalPng > 0) {
    console.log(
      `Size: ${(totalPng / 1024 / 1024).toFixed(1)}MB PNG → ${(totalWebp / 1024 / 1024).toFixed(1)}MB WebP (−${((saved / totalPng) * 100).toFixed(0)}%)`
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
