#!/usr/bin/env node
/** Fail build/deploy if locale message modules don't type-check against registry. */
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const result = spawnSync("npx", ["tsc", "--noEmit", "-p", "tsconfig.json"], {
  cwd: root,
  stdio: "inherit",
  shell: process.platform === "win32",
});

if (result.status !== 0) {
  console.error("i18n/typecheck failed — fix lib/i18n/messages before deploy");
  process.exit(1);
}
console.log("i18n/typecheck OK");
