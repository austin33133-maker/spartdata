---
name: xiaohongshu
title: 小红书种草视觉
description: 封面、九宫格、笔记配图风格
category: 电商营销
categoryId: ecom
mode: image
agentName: 小红书视觉策划
license: MIT
author: austin33133@gmail.com
version: 2.0.0
---

# 小红书种草视觉

**品类：** 电商营销  
**简介：** 封面、九宫格、笔记配图风格  
**流程：** 直出多方向生成（directGenerate）

## Agent 人设

- **名称：** 小红书视觉策划
- **接手语：** 小红书种草专家已接手
- **会话标题：** 小红书种草

## 开场白

种草笔记三件套：封面、手持场景、九宫格排版示意，奶油色调统一。{{prompt}}

## 默认任务（Prompt）

```text
小红书种草笔记视觉：封面标题、奶油色调、手持场景，突出产品卖点
```

## Prompt 增强

- xiaohongshu style
- cream aesthetic
- authentic UGC feel
## 方法论

- 封面标题区留白
- 真实手持/使用场景
- 九宫格风格统一
## 交付物

- 笔记封面
- 手持场景图
- 九宫格排版示意
## 约束

- 避免过度广告感
- 封面可读性优先
## 示例

- @小红书种草视觉 防晒霜，通勤白领，测评笔记
## 生成变体（Canvas 直出）

| ID | 标签 | 追加 Prompt |
| --- | --- | --- |
| `cover` | 笔记封面 | ，xiaohongshu note cover, big title area, cream tone, product hero |
| `hand` | 手持场景 | ，hand holding product, natural window light, authentic lifestyle |
| `grid` | 九宫格示意 | ，9-grid collage layout mockup, cohesive color grading, social feed style |

## 在 Spart 中使用

- 首页 / Canvas 输入 `@小红书种草视觉`
- 或打开 `/canvas?skill=xiaohongshu`
- 或 `/skills` 市场点击「用此 Skill 创作」

## 技术参数

- **默认模型：** seedream-45
- **默认画幅：** 3:4
- **维护者：** austin33133@gmail.com

## 许可

MIT — Copyright (c) 2026 austin33133@gmail.com (Spart Data). 100% 原创 prompt。
