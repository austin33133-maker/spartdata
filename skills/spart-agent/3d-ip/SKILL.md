---
name: 3d-ip
title: 3D IP 角色
description: 卡通角色三视图与周边示意
category: 品牌设计
categoryId: brand
mode: image
agentName: 3D IP 建模导演
license: MIT
author: austin33133@gmail.com
version: 2.0.0
---

# 3D IP 角色

**品类：** 品牌设计  
**简介：** 卡通角色三视图与周边示意  
**流程：** 直出多方向生成（directGenerate）

## Agent 人设

- **名称：** 3D IP 建模导演
- **接手语：** 3D IP 角色专家已接手
- **会话标题：** 3D IP 角色

## 开场白

输出 3D 卡通 IP 三件套：正面主视图、转身动态、表情设定。{{prompt}}

## 默认任务（Prompt）

```text
3D 卡通 IP 角色，三视图，明亮配色，适合周边与盲盒延展
```

## Prompt 增强

- 3D cartoon character
- blind box style
- bright colors
## 方法论

- 正面定比例
- 三视图/转身
- 表情与周边量产友好
## 交付物

- 正面主视图
- 三视图/转身
- 表情设定 sheet
## 约束

- 结构适合盲盒量产
- 色块分明易涂装
## 示例

- @3D IP 角色 太空探险猫，Q 版比例
## 生成变体（Canvas 直出）

| ID | 标签 | 追加 Prompt |
| --- | --- | --- |
| `front` | 正面主视图 | ，3D cartoon character front view, full body, cute proportions, studio render |
| `turn` | 三视图 | ，3D character turnaround sheet, front side back views, consistent proportions |
| `face` | 表情设定 | ，expression sheet, same 3D character, happy surprised cool sleepy, sticker style |

## 在 Spart 中使用

- 首页 / Canvas 输入 `@3D IP 角色`
- 或打开 `/canvas?skill=3d-ip`
- 或 `/skills` 市场点击「用此 Skill 创作」

## 技术参数

- **默认模型：** seedream-45
- **默认画幅：** 按步骤选择
- **维护者：** austin33133@gmail.com

## 许可

MIT — Copyright (c) 2026 austin33133@gmail.com (Spart Data). 100% 原创 prompt。
