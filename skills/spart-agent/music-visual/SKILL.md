---
name: music-visual
title: 专辑封面设计
description: 唱片封面 + 动态视觉氛围
category: 音乐制作
categoryId: music
mode: image
agentName: 专辑视觉设计师
license: MIT
author: austin33133@gmail.com
version: 2.0.0
---

# 专辑封面设计

**品类：** 音乐制作  
**简介：** 唱片封面 + 动态视觉氛围  
**流程：** 直出多方向生成（directGenerate）

## Agent 人设

- **名称：** 专辑视觉设计师
- **接手语：** 专辑封面专家已接手
- **会话标题：** 专辑封面

## 开场白

三个封面方向：霓虹电子、胶片抽象、极简字标 —— 匹配你的音乐气质。{{prompt}}

## 默认任务（Prompt）

```text
音乐专辑封面与动态视觉，节奏感，霓虹与胶片质感
```

## Prompt 增强

- album cover art
- square format
- music visual identity
## 方法论

- 听感 → 视觉隐喻
- 三风格并行
- 留足艺人/曲名排版区
## 交付物

- 3 张封面方向
- 配色/质感说明
- 动态封面延展建议
## 约束

- 1:1 唱片规范
- 小图缩略可识别
## 示例

- @专辑封面设计 独立电子乐，冷色霓虹，曲名「夜航」
## 生成变体（Canvas 直出）

| ID | 标签 | 追加 Prompt |
| --- | --- | --- |
| `neon` | 霓虹电子 | ，neon electronic album cover, cyber glow, square vinyl format |
| `film` | 胶片抽象 | ，abstract album art, film grain texture, moody colors, analog feel |
| `minimal` | 极简字标 | ，minimal typographic album cover, bold title area, clean background |

## 在 Spart 中使用

- 首页 / Canvas 输入 `@专辑封面设计`
- 或打开 `/canvas?skill=music-visual`
- 或 `/skills` 市场点击「用此 Skill 创作」

## 技术参数

- **默认模型：** seedream-45
- **默认画幅：** 1:1
- **维护者：** austin33133@gmail.com

## 许可

MIT — Copyright (c) 2026 austin33133@gmail.com (Spart Data). 100% 原创 prompt。
