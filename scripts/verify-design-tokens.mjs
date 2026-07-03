#!/usr/bin/env node
/**
 * CI: fail if banned design-token literals remain (Module 10).
 * Allowed radius: rounded-sm | rounded-md | rounded-lg | rounded-full
 */
import { readdirSync, readFileSync, statSync } from "fs";
import { join, extname } from "path";

const ROOT = process.cwd();
const EXT = new Set([".ts", ".tsx", ".css"]);
const SKIP = new Set(["node_modules", ".next", ".git", "dist"]);

const BANNED = [
  /rounded-\[\d/,
  /rounded-xl\b/,
  /rounded-2xl\b/,
  /rounded-3xl\b/,
  /rounded-\[var\(--radius-(?!sm|md|lg|full)/,
  /transition-all\b/,
  /duration-150\b/,
  /ease-out\b/,
  /tracking-tight\b.*text-ink/,
  /letter-spacing:\s*-/,
];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (SKIP.has(name)) continue;
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (EXT.has(extname(name))) out.push(p);
  }
  return out;
}

let failed = false;
for (const file of walk(ROOT)) {
  if (file.includes("verify-design-tokens")) continue;
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, i) => {
    for (const re of BANNED) {
      if (re.test(line)) {
        console.error(`FAIL ${file}:${i + 1}: ${line.trim().slice(0, 100)}`);
        failed = true;
        break;
      }
    }
  });
}

if (failed) process.exit(1);
console.log("OK: design token literals check passed");
