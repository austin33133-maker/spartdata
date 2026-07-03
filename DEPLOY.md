# Spart Data Web — 服务器部署指南

## 方式 A：Docker 一键部署（推荐）

### 1. 上传代码到服务器

```bash
# 本地打包（Windows PowerShell）
cd C:\Users\Administrator\Projects\spartdata-web
tar -czf spartdata-web.tar.gz --exclude=node_modules --exclude=.next .

# 上传到 Linux 服务器
scp spartdata-web.tar.gz root@你的服务器IP:/opt/
ssh root@你的服务器IP
cd /opt && mkdir -p spartdata-web && tar -xzf spartdata-web.tar.gz -C spartdata-web
cd spartdata-web
```

或使用 Git：

```bash
git clone <你的仓库> /opt/spartdata-web
cd /opt/spartdata-web
```

### 2. 配置环境变量

```bash
cp .env.production.example .env.production
nano .env.production
```

必填：

```env
SPART_API_KEY=sk-你的密钥
NEXT_PUBLIC_API_BASE_URL=https://www.spartdata.com/v1
NEXT_PUBLIC_SITE_URL=https://www.spartdata.com
```

### 3. 安装 Docker 并启动

```bash
curl -fsSL https://get.docker.com | sh
chmod +x deploy/deploy.sh
bash deploy/deploy.sh
```

### 4. 域名与 HTTPS

1. DNS：`www.spartdata.com` → 服务器公网 IP  
2. 证书（Let's Encrypt 示例）：

```bash
apt install certbot
certbot certonly --standalone -d www.spartdata.com -d spartdata.com
cp /etc/letsencrypt/live/www.spartdata.com/fullchain.pem deploy/ssl/
cp /etc/letsencrypt/live/www.spartdata.com/privkey.pem deploy/ssl/
```

3. 编辑 `deploy/nginx.conf`，取消 HTTPS `server` 块注释  
4. `docker compose restart nginx`

---

## 方式 B：仅 Docker Web（端口 3000）

适合前面已有 Nginx / Cloudflare：

```bash
docker compose -f docker-compose.web-only.yml --env-file .env.production up -d --build
```

---

## 方式 C：PM2 + Node（不用 Docker）

```bash
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
apt install -y nodejs
cd /opt/spartdata-web
npm ci
cp .env.production.example .env.production
# 编辑 .env.production
npm run build
npm install -g pm2
pm2 start ecosystem.config.js
pm2 save && pm2 startup
```

Nginx 反代示例：

```nginx
location / {
    proxy_pass http://127.0.0.1:3000;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

---

## 常用命令

```bash
docker compose logs -f web      # 日志
docker compose restart web      # 重启
docker compose down             # 停止
docker compose up -d --build    # 更新后重建
```

---

## 验证

- http://服务器IP/ — 首页 4 Tab  
- /generate — WebUI  
- /me/settings — API Key  
- /apis — API 开放平台  

API 请求会转发到 `https://www.spartdata.com/v1`。
