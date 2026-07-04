#!/usr/bin/env node
/** Quick production link audit — run: node scripts/link-audit.mjs */
const BASE = process.env.AUDIT_BASE || "https://www.spartdata.com";

const apis = [
  "/api/health",
  "/api/studio/showcase",
  "/api/studio/models/catalog",
  "/api/studio/auth/turnstile-config",
  "/api/studio/auth/register-config",
  "/api/studio/billing/catalog",
  "/api/studio/gallery",
  "/api/v1/models",
];

const pages = [
  "/",
  "/canvas",
  "/skills",
  "/inspiration",
  "/generate",
  "/login",
  "/register",
  "/pricing",
  "/viphome",
  "/about",
  "/privacy",
  "/terms",
  "/tokushoho",
  "/apis",
  "/docs",
  "/help",
  "/faq",
  "/contact",
  "/gallery",
  "/models",
  "/workflows",
  "/comfyui",
  "/train",
  "/asset",
  "/me/billing",
  "/me/membership",
  "/ai-tool/image-generator",
  "/ai-tool/video-generator",
  "/video-generate",
  "/publish",
  "/feedback",
  "/security",
  "/cases",
  "/company",
  "/founder",
  "/client",
  "/console",
  "/image-model",
  "/video-effect",
  "/ai-tool/apps",
  "/ai-tool/batch",
  "/embed/creation-dock",
  "/robots.txt",
  "/sitemap.xml",
  "/showcase/w-tea.png",
  "/s-assets/v2/_next/static/chunks/webpack-d57671edd90551a8.js",
];

async function check(path, method = "GET") {
  const url = `${BASE}${path}`;
  const t0 = performance.now();
  try {
    const res = await fetch(url, {
      method,
      redirect: "manual",
      signal: AbortSignal.timeout(15000),
    });
    const ms = Math.round(performance.now() - t0);
    const loc = res.headers.get("location");
    return { path, status: res.status, ms, loc: loc?.slice(0, 60) };
  } catch (e) {
    return { path, status: "ERR", ms: Math.round(performance.now() - t0), err: String(e.message || e) };
  }
}

const results = [];
for (const p of apis) results.push(await check(p));
console.log("\n=== API ===");
for (const r of results) {
  const flag = r.status === 200 ? "OK" : r.status === 404 ? "404" : r.status === 503 ? "FAIL" : "WARN";
  console.log(`${flag.padEnd(4)} ${r.status} ${String(r.ms).padStart(5)}ms ${r.path}${r.loc ? " → " + r.loc : ""}`);
}

console.log("\n=== PAGES & STATIC ===");
const pageResults = [];
for (const p of pages) pageResults.push(await check(p));

const ok = [];
const warn = [];
const fail = [];
for (const r of pageResults) {
  const s = r.status;
  if (s === 200 || s === 304) ok.push(r);
  else if (s === 308 || s === 301 || s === 302 || s === 307) warn.push(r);
  else fail.push(r);
}

for (const r of [...ok, ...warn, ...fail]) {
  const flag = r.status === 200 || r.status === 304 ? "OK" : [301, 302, 307, 308].includes(r.status) ? "REDIR" : "FAIL";
  console.log(`${flag.padEnd(5)} ${String(r.status).padEnd(4)} ${String(r.ms).padStart(5)}ms ${r.path}${r.loc ? " → " + r.loc : ""}${r.err ? " " + r.err : ""}`);
}

console.log("\n=== SUMMARY ===");
console.log(`API: ${results.filter((r) => r.status === 200).length}/${results.length} OK`);
console.log(`Pages 200: ${ok.length}, redirects: ${warn.length}, fail: ${fail.length}`);
if (fail.length) process.exitCode = 1;
