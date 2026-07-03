#!/usr/bin/env node
/** Compare i18n key coverage: ja vs zh-CN vs en */
import { readFileSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..", "lib", "i18n", "messages");

function keys(obj, prefix = "") {
  const out = [];
  for (const [k, v] of Object.entries(obj)) {
    const p = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) out.push(...keys(v, p));
    else out.push(p);
  }
  return out;
}

function load(name) {
  const text = readFileSync(join(root, name), "utf8");
  const m = text.match(/export const \w+[^=]*=\s*(\{[\s\S]*\});?\s*$/);
  if (!m) throw new Error(`parse ${name}`);
  // eslint-disable-next-line no-eval
  return eval(`(${m[1]})`);
}

const en = load("en.ts");
const ja = load("ja.ts");
const zh = load("zh-CN.ts");

const enKeys = new Set(keys(en));
const jaMissing = [...enKeys].filter((k) => !keys(ja).includes(k));
const zhMissing = [...enKeys].filter((k) => !keys(zh).includes(k));

console.log("ja missing vs en:", jaMissing.length);
jaMissing.slice(0, 20).forEach((k) => console.log(" ", k));
console.log("zh-CN missing vs en:", zhMissing.length);
