#!/usr/bin/env node
/**
 * CI: fail if public HTML contains simplified Chinese UI strings (ja default market).
 * Usage: node scripts/verify-ja-locale.mjs [baseUrl]
 */
const BASE = process.argv[2] || "http://127.0.0.1:3002";
const PATHS = ["/", "/pricing", "/tokushoho", "/company", "/terms", "/privacy"];

const BANNED = [
  "图片 · 视频",
  "一键生成",
  "首页",
  "资产",
  "登录/注册",
  "SpartDate",
  "億品恵",
  "050-1234-5678",
];

async function check(path) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Accept-Language": "ja,ja-JP;q=0.9" },
  });
  const html = await res.text();
  const hits = BANNED.filter((s) => html.includes(s));
  return { path, status: res.status, hits };
}

async function main() {
  let failed = false;
  for (const path of PATHS) {
    const r = await check(path);
    if (r.status !== 200) {
      console.error(`FAIL ${path} HTTP ${r.status}`);
      failed = true;
      continue;
    }
    if (r.hits.length) {
      console.error(`FAIL ${path} banned strings: ${r.hits.join(", ")}`);
      failed = true;
    } else {
      console.log(`OK ${path}`);
    }
  }
  process.exit(failed ? 1 : 0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
