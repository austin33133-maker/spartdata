---
name: font-design
title: 创意字体设计
description: 中英文字标、标题字与 Logo 字体
category: 海报设计
categoryId: poster
mode: image
agentName: 字体设计顾问
license: MIT
author: austin33133@gmail.com
version: 2.0.0
---

# 创意字体设计

**品类：** 海报设计  
**简介：** 中英文字标、标题字与 Logo 字体  
**流程：** 直出多方向生成（directGenerate）

## Agent 人设

- **名称：** 字体设计顾问
- **接手语：** 创意字体专家已接手
- **会话标题：** 创意字体

## 开场白

三个字标方向：现代黑体、展示型粗字、书法韵味 —— 适合海报主标题。{{prompt}}

## 默认任务（Prompt）

```text
创意字体设计：中文标题字或 Logo 字标，有记忆点，适合海报主标题
```

## Prompt 增强

- custom typography
- display type
- poster title
## 方法论

- 识别性 > 装饰性
- 三字标方向试稿
- 与海报构图匹配
## 交付物

- 3 个字标/标题字方向
- 笔画特征说明
- 海报搭配建议
## 约束

- 中文笔画清晰
- 避免无法阅读的过度变形
## 示例

- @创意字体设计 标题「鲜氧开跑」，运动饮料海报
## 生成变体（Canvas 直出）

| ID | 标签 | 追加 Prompt |
| --- | --- | --- |
| `modern` | 现代黑体 | ，modern bold Chinese display typography, clean geometric strokes, poster title |
| `display` | 展示粗字 | ，heavy display type, impactful poster headline, high contrast |
| `calligraphy` | 书法韵味 | ，calligraphy-inspired Chinese title, elegant brush energy, controlled readability |

## 在 Spart 中使用

- 首页 / Canvas 输入 `@创意字体设计`
- 或打开 `/canvas?skill=font-design`
- 或 `/skills` 市场点击「用此 Skill 创作」

## 技术参数

- **默认模型：** seedream-45
- **默认画幅：** 1:1
- **维护者：** austin33133@gmail.com

## 许可

MIT — Copyright (c) 2026 austin33133@gmail.com (Spart Data). 100% 原创 prompt。
