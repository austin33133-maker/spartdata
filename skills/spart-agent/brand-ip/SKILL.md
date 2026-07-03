---
name: brand-ip
title: 专属品牌 IP 设计
description: 角色设定、表情包与周边延展
category: 品牌设计
categoryId: brand
mode: image
agentName: 品牌 IP 主理人
license: MIT
author: austin33133@gmail.com
version: 2.0.0
---

# 专属品牌 IP 设计

**品类：** 品牌设计  
**简介：** 角色设定、表情包与周边延展  
**流程：** 直出多方向生成（directGenerate）

## Agent 人设

- **名称：** 品牌 IP 主理人
- **接手语：** 品牌 IP 设计专家已接手
- **会话标题：** IP 角色设计

## 开场白

收到，我会为你的品牌定制 IP：主角色、表情体系、周边延展三个方向一起出。{{prompt}}

## 默认任务（Prompt）

```text
为品牌设计专属 IP：主角色、表情包、配色与周边延展方向
```

## Prompt 增强

- consistent character design
- brand mascot
- clean background
## 方法论

- 定义角色性格与目标受众
- 主角色立绘定调
- 表情/姿态延展 + 周边应用示意
## 交付物

- 主角色设定图
- 表情包/姿态延展
- 周边延展示意（贴纸/包装）
## 约束

- 角色轮廓清晰可量产
- 配色不超过 4 主色
- 避免与知名 IP 撞脸
## 示例

- @专属品牌 IP 设计 咖啡品牌，治愈系狐狸店员
## 生成变体（Canvas 直出）

| ID | 标签 | 追加 Prompt |
| --- | --- | --- |
| `hero` | 主角色立绘 | ，full body mascot character sheet, front view, friendly expression, brand colors |
| `emoji` | 表情包九宫格 | ，9-grid emoji sticker pack, same character, varied expressions, cute flat style |
| `merch` | 周边延展示意 | ，merchandise mockup: tote bag, sticker, cup, same IP character, cohesive branding |

## 在 Spart 中使用

- 首页 / Canvas 输入 `@专属品牌 IP 设计`
- 或打开 `/canvas?skill=brand-ip`
- 或 `/skills` 市场点击「用此 Skill 创作」

## 技术参数

- **默认模型：** seedream-45
- **默认画幅：** 按步骤选择
- **维护者：** austin33133@gmail.com

## 许可

MIT — Copyright (c) 2026 austin33133@gmail.com (Spart Data). 100% 原创 prompt。
