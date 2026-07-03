# 国内访问加速（CDN）

Spart 主站部署在 **AWS 东京**。国内用户直连 TTFB 通常 **1–3 秒**，表现为「慢、像断网」。

## 推荐方案（按 ROI）

### 1. Cloudflare（已用则调规则）

在 Cloudflare Dashboard → **Caching** → **Cache Rules**：

| 路径 | 行为 |
|------|------|
| `/s-assets/v2/_next/static/*` | Cache Everything, Edge TTL 1 month |
| `/_next/static/*` | Cache Everything, Edge TTL 1 month |
| `/showcase/*` | Cache Everything, Edge TTL 7 days |
| `/brand/*` | Cache Everything, Edge TTL 7 days |
| `/*` (HTML/API) | Bypass cache |

启用 **Argo Smart Routing**（付费）可进一步降低跨境延迟。

### 2. 阿里云 CDN / 腾讯云 CDN（国内用户主力）

1. 加速域名：`cdn.spartdata.com` 或国内备案域名 CNAME 到 CDN
2. 源站：`www.spartdata.com`（443）
3. 缓存：
   - `/s-assets/v2/_next/static/` → 30 天
   - `/_next/static/` → 30 天
   - `/showcase/` → 7 天
   - 动态 HTML/API → 不缓存
4. 开启 HTTPS、HTTP/2、Gzip/Brotli

部署后把国内营销链接改为 CDN 域名。

### 部署后清 Cloudflare HTML 缓存

在服务器 `.env.local` 配置（**不要提交到 git**）：

```bash
CLOUDFLARE_ZONE_ID=你的zone_id
CLOUDFLARE_API_TOKEN=有 Zone.Cache Purge 权限的 token
```

每次 `remote-install-web.sh` 成功后会自动执行 `deploy/purge-cloudflare-cache.sh`，清除 `/`、`/login` 等 HTML，避免 BUILD_ID 与 chunk 不一致导致白屏。

手动执行：

```bash
bash /opt/spartdata-web/deploy/purge-cloudflare-cache.sh
```

### 3. 源站 Nginx（已含在 `deploy/nginx-spartdata-web.conf`）

静态资源 long-cache；HTML `no-cache` 避免 BUILD_ID 不一致白屏。

## 验证

```bash
curl -w "ttfb:%{time_starttransfer}s total:%{time_total}s\n" -o /dev/null -s https://www.spartdata.com/api/health
curl -w "ttfb:%{time_starttransfer}s\n" -o /dev/null -s https://www.spartdata.com/_next/static/chunks/webpack-*.js
```

国内节点 TTFB 目标：**静态 < 200ms，API < 800ms**。
