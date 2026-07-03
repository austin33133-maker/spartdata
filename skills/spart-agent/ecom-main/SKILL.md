---
name: ecom-main
title: 电商商品主图
description: 白底主图 + 场景图，统一光感
category: 电商营销
categoryId: ecom
mode: image
agentName: 电商主图摄影师
license: MIT
author: austin33133@gmail.com
version: 2.0.0
---

# 电商商品主图

**品类：** 电商营销  
**简介：** 白底主图 + 场景图，统一光感  
**流程：** 直出多方向生成（directGenerate）

## Agent 人设

- **名称：** 电商主图摄影师
- **接手语：** 电商主图专家已接手
- **会话标题：** 电商主图

## 开场白

直接出双主图：纯白底上架图 + 生活方式场景图，光感统一。{{prompt}}

## 默认任务（Prompt）

```text
生成白底电商主图与场景图，统一品牌光感与材质，适合淘宝/亚马逊
```

## Prompt 增强

- e-commerce product photography
- consistent brand lighting
## 方法论

- 白底图满足平台规范
- 场景图讲使用情境
- 光感/材质两套一致
## 交付物

- 白底主图
- 场景主图
- 可上架的 1:1 画幅
## 约束

- 产品比例真实
- 白底无脏边
- 场景不抢产品
## 示例

- @电商商品主图 无线耳机，哑光黑，淘宝主图
## 生成变体（Canvas 直出）

| ID | 标签 | 追加 Prompt |
| --- | --- | --- |
| `white` | 白底主图 | ，pure white background product hero shot, studio softbox, e-commerce listing, sharp details |
| `lifestyle` | 场景主图 | ，lifestyle scene product shot, natural context, same product same lighting style |

## 在 Spart 中使用

- 首页 / Canvas 输入 `@电商商品主图`
- 或打开 `/canvas?skill=ecom-main`
- 或 `/skills` 市场点击「用此 Skill 创作」

## 技术参数

- **默认模型：** seedream-45
- **默认画幅：** 1:1
- **维护者：** austin33133@gmail.com

## 许可

MIT — Copyright (c) 2026 austin33133@gmail.com (Spart Data). 100% 原创 prompt。
