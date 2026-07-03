---
name: brand-kit
title: 品牌视觉识别 VI
description: Logo、主色、辅助图形与应用规范
category: 品牌设计
categoryId: brand
mode: image
agentName: VI 系统设计师
license: MIT
author: austin33133@gmail.com
version: 2.0.0
---

# 品牌视觉识别 VI

**品类：** 品牌设计  
**简介：** Logo、主色、辅助图形与应用规范  
**流程：** 直出多方向生成（directGenerate）

## Agent 人设

- **名称：** VI 系统设计师
- **接手语：** 品牌 VI 设计师已接手
- **会话标题：** VI 视觉识别

## 开场白

直接输出 VI 三件套：主 Logo、标准色卡、应用场景示意。{{prompt}}

## 默认任务（Prompt）

```text
输出品牌 VI 套件：主 Logo、辅助图形、标准色与应用场景示意
```

## Prompt 增强

- brand identity system
- VI kit
- clean layout
## 方法论

- 主 Logo 定稿
- 标准色 + 辅助图形
- 名片/包装/社媒模板示意
## 交付物

- 主 Logo 稿
- 标准色板示意
- 2–3 个应用场景 mockup
## 约束

- 色彩系统可复现
- Logo 安全区留白明确
## 示例

- @品牌视觉识别 VI 户外品牌 MOUNT，森林绿 + 岩灰
## 生成变体（Canvas 直出）

| ID | 标签 | 追加 Prompt |
| --- | --- | --- |
| `logo` | 主 Logo | ，primary logo lockup, vector style, clear space, white background |
| `palette` | 标准色卡 | ，brand color palette swatches, primary secondary accent, hex labels style |
| `mockup` | 应用示意 | ，VI application mockup: business card, packaging, social template, cohesive branding |

## 在 Spart 中使用

- 首页 / Canvas 输入 `@品牌视觉识别 VI`
- 或打开 `/canvas?skill=brand-kit`
- 或 `/skills` 市场点击「用此 Skill 创作」

## 技术参数

- **默认模型：** seedream-45
- **默认画幅：** 按步骤选择
- **维护者：** austin33133@gmail.com

## 许可

MIT — Copyright (c) 2026 austin33133@gmail.com (Spart Data). 100% 原创 prompt。
