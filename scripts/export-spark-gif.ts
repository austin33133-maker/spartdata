/**
 * Export Spart 小光 Spark as transparent animated GIF (premium quality).
 * Usage: npm run export:spark-gif
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Resvg } from "@resvg/resvg-js";
import { buildSpartSparkSvg, sparkMotionAt } from "../lib/brand/spart-spark-art";
import * as gifenc from "gifenc";

const { GIFEncoder, quantize, applyPalette } = gifenc;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const OUT_PUBLIC = path.join(ROOT, "public", "brand", "spart-spark.gif");
const OUT_DESKTOP = path.join(
  process.env.USERPROFILE || process.env.HOME || "",
  "Desktop",
  "spart-spark.gif"
);

const SIZE = 480;
const FPS = 20;
const LOOP_SECONDS = 2.16; /* 3 次弹跳 */
const FRAMES = Math.round(FPS * LOOP_SECONDS);
const COLORS = 256;

function renderFrame(svg: string) {
  return new Resvg(svg, {
    fitTo: { mode: "width", value: SIZE },
    background: "rgba(0,0,0,0)",
  }).render();
}

/** Binary alpha — 只保留全透明，不强行把半透明压成不透明（避免黑圈） */
function cleanAlpha(rgba: Uint8Array) {
  const out = new Uint8Array(rgba);
  for (let i = 3; i < out.length; i += 4) {
    if (out[i] < 128) {
      out[i - 3] = 0;
      out[i - 2] = 0;
      out[i - 1] = 0;
      out[i] = 0;
    }
  }
  return out;
}

function buildPalette(frames: Uint8Array[]) {
  const step = Math.max(1, Math.floor(frames.length / 8));
  let total = 0;
  for (let i = 0; i < frames.length; i += step) total += frames[i].length;
  const merged = new Uint8Array(total);
  let offset = 0;
  for (let i = 0; i < frames.length; i += step) {
    merged.set(frames[i], offset);
    offset += frames[i].length;
  }
  return quantize(merged, COLORS);
}

async function main() {
  console.log(`Rendering ${FRAMES} frames @ ${FPS}fps, ${SIZE}px, ${COLORS} colors...`);

  const frames: Uint8Array[] = [];

  for (let i = 0; i < FRAMES; i++) {
    const t = (i / FRAMES) * LOOP_SECONDS;
    const svg = buildSpartSparkSvg(sparkMotionAt(t), { size: SIZE });
    frames.push(cleanAlpha(renderFrame(svg).pixels));
    if ((i + 1) % 20 === 0 || i === FRAMES - 1) {
      console.log(`  frame ${i + 1}/${FRAMES}`);
    }
  }

  const palette = buildPalette(frames);
  const gif = GIFEncoder();
  const delay = Math.round(1000 / FPS);

  for (const rgba of frames) {
    gif.writeFrame(applyPalette(rgba, palette), SIZE, SIZE, {
      palette,
      delay,
      transparent: true,
      repeat: 0,
      dispose: 2,
    });
  }

  gif.finish();
  const bytes = Buffer.from(gif.bytes());

  fs.mkdirSync(path.dirname(OUT_PUBLIC), { recursive: true });
  fs.writeFileSync(OUT_PUBLIC, bytes);
  fs.writeFileSync(OUT_DESKTOP, bytes);

  // Static SVG for reference
  fs.writeFileSync(
    path.join(ROOT, "public", "brand", "spart-spark-static.svg"),
    buildSpartSparkSvg({}, { size: 480 })
  );

  console.log(`Done: ${OUT_PUBLIC} (${(bytes.length / 1024).toFixed(1)} KB)`);
  console.log(`Copy: ${OUT_DESKTOP}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
