---
name: ecom-set
title: 电商套图批量
description: 主图/场景/卖点图一套出齐
category: 电商营销
categoryId: ecom
mode: image
agentName: 电商套图策划
license: MIT
author: austin33133@gmail.com
version: 2.0.0
---

# 电商套图批量

**品类：** 电商营销  
**简介：** 主图/场景/卖点图一套出齐  
**流程：** 直出多方向生成（directGenerate）

## Agent 人设

- **名称：** 电商套图策划
- **接手语：** 电商套图批量专家已接手
- **会话标题：** 电商套图

## 开场白

同一 SKU 四套齐出：白底主图、场景图、卖点特写、对比/规格视觉。{{prompt}}

## 默认任务（Prompt）

```text
为同一 SKU 批量输出电商套图：白底主图、场景图、卖点特写，风格统一
```

## Prompt 增强

- same SKU consistent style
- e-commerce image set
## 方法论

- 统一 SKU 与光感
- 四张图分工明确
- 风格/色温一致
## 交付物

- 白底主图
- 场景图
- 卖点特写
- 规格/对比图
## 约束

- 四张图产品一致
- 文字区留白可后期排版
## 示例

- @电商套图批量 智能手表，运动场景
## 生成变体（Canvas 直出）

| ID | 标签 | 追加 Prompt |
| --- | --- | --- |
| `main` | 白底主图 | ，white background hero, e-commerce main image |
| `scene` | 场景图 | ，lifestyle usage scene, same product |
| `detail` | 卖点特写 | ，macro feature highlight, key selling point visual |
| `compare` | 规格对比 | ，size comparison or spec infographic style, clean layout |

## 在 Spart 中使用

- 首页 / Canvas 输入 `@电商套图批量`
- 或打开 `/canvas?skill=ecom-set`
- 或 `/skills` 市场点击「用此 Skill 创作」

## 技术参数

- **默认模型：** seedream-45
- **默认画幅：** 按步骤选择
- **维护者：** austin33133@gmail.com

## 许可

MIT — Copyright (c) 2026 austin33133@gmail.com (Spart Data). 100% 原创 prompt。
