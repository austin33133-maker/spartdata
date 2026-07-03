#!/usr/bin/env node
/**
 * Regenerate skills/spart-agent/<id>/SKILL.md from catalog.json (v2 runtime)
 * Usage: node scripts/export-agent-skills.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, "..");
const catalogPath = path.join(root, "skills/spart-agent/catalog.json");
const outRoot = path.join(root, "skills/spart-agent");

const catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"));

function bulletList(items) {
  if (!items?.length) return "_（无）_\n";
  return items.map((x) => `- ${x}`).join("\n") + "\n";
}

function renderVariants(rt) {
  if (!rt?.variants?.length) return "";
  return `## 生成变体（Canvas 直出）

| ID | 标签 | 追加 Prompt |
| --- | --- | --- |
${rt.variants.map((v) => `| \`${v.id}\` | ${v.label} | ${v.suffix.replace(/\|/g, "\\|")} |`).join("\n")}
`;
}

function renderSkillMd(skill) {
  const rt = skill.runtime ?? {};
  const flowLine = rt.directGenerate
    ? "**流程：** 直出多方向生成（directGenerate）"
    : rt.stepTemplate
      ? `**流程：** 分步确认（模板 \`${rt.stepTemplate}\`）`
      : "**流程：** 通用分步";

  return `---
name: ${skill.id}
title: ${skill.title}
description: ${skill.description}
category: ${skill.category}
categoryId: ${skill.categoryId}
mode: ${rt.mode ?? "image"}
agentName: ${rt.agentName ?? "Spart Agent"}
license: MIT
author: austin33133@gmail.com
version: ${catalog.version}
---

# ${skill.title}

**品类：** ${skill.category}  
**简介：** ${skill.description}  
${flowLine}

## Agent 人设

- **名称：** ${rt.agentName ?? "Spart Agent"}
- **接手语：** ${rt.agentTitle ?? "—"}
- **会话标题：** ${rt.sessionTitle ?? skill.title}

## 开场白

${rt.intro ?? skill.prompt}

## 默认任务（Prompt）

\`\`\`text
${skill.prompt}
\`\`\`

${rt.promptEnrich?.length ? `## Prompt 增强\n\n${bulletList(rt.promptEnrich)}` : ""}${rt.methodology?.length ? `## 方法论\n\n${bulletList(rt.methodology)}` : ""}${rt.deliverables?.length ? `## 交付物\n\n${bulletList(rt.deliverables)}` : ""}${rt.constraints?.length ? `## 约束\n\n${bulletList(rt.constraints)}` : ""}${rt.examples?.length ? `## 示例\n\n${bulletList(rt.examples)}` : ""}${renderVariants(rt)}
## 在 Spart 中使用

- 首页 / Canvas 输入 \`@${skill.title}\`
- 或打开 \`/canvas?skill=${skill.id}\`
- 或 \`/skills\` 市场点击「用此 Skill 创作」

## 技术参数

- **默认模型：** ${rt.defaultModel ?? "seedream-45"}
- **默认画幅：** ${rt.defaultRatio ?? "按步骤选择"}
- **维护者：** austin33133@gmail.com

## 许可

MIT — Copyright (c) 2026 austin33133@gmail.com (Spart Data). 100% 原创 prompt。
`;
}

let written = 0;
for (const skill of catalog.skills) {
  const dir = path.join(outRoot, skill.id);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "SKILL.md"), renderSkillMd(skill), "utf8");
  written++;
}

console.log(`OK: exported ${written} SKILL.md files (catalog v${catalog.version})`);
