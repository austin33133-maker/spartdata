# Spart Data

**开源 AI 设计工作台 + 17 个可执行的 Agent Skill** — 不只给 prompt，而是带方法论、多方案、分步确认的完整设计 Agent 流程。

[![Live Demo](https://img.shields.io/badge/demo-spartdata.com-111?labelColor=222)](https://www.spartdata.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Maintainer](https://img.shields.io/badge/maintainer-austin33133@gmail.com-lightgrey)](mailto:austin33133@gmail.com)

> **English:** Open-source AI design studio with **17 MIT Agent Skills** — each skill ships agent persona, variants, methodology, and canvas flows, not just a prompt string. [Live site](https://www.spartdata.com) · [Skills catalog](./skills/spart-agent/catalog.json)

---

## 这是干什么的？

**Spart Data** 面向 **品牌、电商、海报、短视频** 等视觉产出场景，把「聊天 + 生图 + 工作流」做成一条可交付的设计流水线。

| 你现在的痛点 | Spart 怎么解决 |
|---|---|
| 只会写 prompt，产出不稳定 | **17 个 Agent Skill**，每个带专家人设、方法论、交付清单 |
| 一次只出一张图，难选方向 | **多方案并行**（如 Logo 三方向、主图多构图） |
| AI 工具像玩具，落不了地 | **Agent Canvas 分步确认** → 再生成，贴近真实设计协作 |
| 想自建产品，只有模型 API | **完整 Web 前端 + Skill 运行时 + Gateway 对接**，MIT 可 fork |

**在线体验：** https://www.spartdata.com  
**Skill 市场：** https://www.spartdata.com/skills  
**Agent 画布：** https://www.spartdata.com/canvas?skill=ecom-main

---

## 适合谁？

- **设计师 / 运营** — 用 `@Skill` 快速出 Logo、电商主图、海报、小红书套图
- **电商 & DTC 团队** — 主图、详情页、活动 KV 一套方法论，减少反复改 prompt
- **开发者 / 创业者** — fork 本仓库，接入自己的 Gateway，做「设计 Agent SaaS」
- **Agent 爱好者** — 学习如何把 Skill 做成 **catalog + runtime + 多 variant**，而不只是 Markdown 包

---

## 开源里有什么？

```
skills/spart-agent/     ← 17 个原创 Skill（prompt + 流程 + 方法论）MIT
lib/agent-skill-runtime.ts
lib/agent-canvas-flow.ts
app/ + components/      ← 完整 Studio UI（首页 / 灵感 / Canvas / 会员 / API）
```

- **100% 原创** prompt 与 Agent 流程（见 [OPEN_SOURCE.md](./OPEN_SOURCE.md)）
- **License:** [MIT](./LICENSE) · Maintainer: [austin33133@gmail.com](mailto:austin33133@gmail.com)
- 编辑 Skill 后：`npm run skills:export`

### Skill 覆盖（4 大类 · 17 个）

| 类别 | 示例 Skill |
|------|-----------|
| 品牌设计 | 极简 Logo、品牌 IP、VI 手册、3D Icon |
| 电商营销 | 主图、详情页、套图、小红书笔记图 |
| 海报设计 | 活动 KV、社媒海报、创意字体 |
| 音乐 / 视频 | 专辑视觉、动态封面、产品短片 |

每个 Skill 包含：`agentName` · `intro` · `variants[]` · `methodology[]` · `deliverables[]` · `constraints[]`

---

## 和「普通 AI 生图站」差在哪？

1. **Skill = 小型设计方法论**，不是一句 prompt 模板  
2. **Canvas Agent** 先问清需求、给方案，再调模型生成  
3. **同一套 Skill** 可在站点 `@` 调用、在 `/canvas` 深度协作、在 `catalog.json` 里二次开发  
4. **前后端一体开源**，可部署私有版，对接 [Spart Gateway](https://www.spartdata.com/v1) 或任意 OpenAI 兼容 API  

---

## 功能一览


- 首页 4 Tab：图片模型 / 视频特效 / 发现灵感 / 工作流
- 在线生图 WebUI（CHECKPOINT / VAE / 文生图 / 高级参数）
- 图片视频生成器（4 Tab）
- 工作流 ComfyUI / LoRA 训练
- 会员中心 / API 开放平台
- 灵感画廊 / 模型详情 / 教程 / 活动
- Windows 客户端下载页
- 登录注册 + 算力系统 + API Key 配置

## 快速开始

```bash
cd C:\Users\Administrator\Projects\spartdata-web
npm install
cp .env.local.example .env.local
# 编辑 .env.local 填入 SPART_API_KEY
npm run dev
```

打开 http://localhost:3000

## Agent Skills（开源 · MIT）

Spart **100% 原创** 17 个设计 Agent Skill — 详见上方「开源里有什么」与 [catalog.json](./skills/spart-agent/catalog.json)。

- **Maintainer:** austin33133@gmail.com
- **License:** [MIT](./LICENSE) · 详见 [OPEN_SOURCE.md](./OPEN_SOURCE.md)
- `skills/spart-agent/catalog.json` — 编辑后运行 `npm run skills:export`
- 站点内：`/skills`、`@` 提及、`/canvas`

## API 对接

默认连接 `https://www.spartdata.com/v1`（OpenAI 兼容）

环境变量：
- `NEXT_PUBLIC_API_BASE_URL` — Gateway Base URL
- `SPART_API_KEY` — 服务端 API Key
- 用户可在 `/me/settings` 配置个人 API Key

## 路由

| 路径 | 说明 |
|------|------|
| `/` | 首页 |
| `/generate` | 在线生图 WebUI |
| `/ai-tool/image-generator` | 图片视频生成器 |
| `/modelinfo/:id` | 模型详情 |
| `/viphome` | 会员中心 |
| `/apis` | API 开放平台 |
| `/gallery` | 灵感库 |
| `/workflow` | ComfyUI 工作流 |
| `/train` | LoRA 训练 |
| `/client` | Windows 客户端 |
| `/docs` | API 文档 |
| `/me/settings` | API Key 配置 |

## 部署到服务器

详见 **[DEPLOY.md](./DEPLOY.md)**

**Docker 一键（Linux 服务器）：**

```bash
cp .env.production.example .env.production
# 编辑 SPART_API_KEY
bash deploy/deploy.sh
```

**Windows 打包并 SSH 部署：**

```powershell
.\deploy\deploy.ps1 -ServerIP 你的服务器IP -User root
```
