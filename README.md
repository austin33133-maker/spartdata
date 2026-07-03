# Spart Data Web

Spart Data 官方 Web · AI Studio（图像 / 视频 / Agent / 工作流）· 对接 Spart Data Gateway API

**License:** [MIT](./LICENSE) · **Maintainer:** [austin33133@gmail.com](mailto:austin33133@gmail.com) · **Site:** https://www.spartdata.com

> Agent Skills 与 Web 前端均为 Spart 原创（MIT）。发布说明见 [OPEN_SOURCE.md](./OPEN_SOURCE.md)。

## 功能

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

Spart **100% 原创** 17 个设计 Agent Skill。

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
