#!/usr/bin/env bash
set -euo pipefail

# Spart Data Web 一键部署（Linux 服务器 + Docker）
# 用法: bash deploy/deploy.sh

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "==> Spart Data Web 部署"
echo "    目录: $ROOT"

if ! command -v docker &>/dev/null; then
  echo "错误: 请先安装 Docker"
  echo "  curl -fsSL https://get.docker.com | sh"
  exit 1
fi

if [ ! -f .env.production ]; then
  if [ -f .env.production.example ]; then
    cp .env.production.example .env.production
    echo "已创建 .env.production — 请编辑 SPART_API_KEY 后重新运行"
    exit 1
  fi
fi

mkdir -p deploy/ssl

echo "==> 构建并启动容器..."
docker compose --env-file .env.production build --no-cache
docker compose --env-file .env.production up -d

echo ""
echo "==> 部署完成"
echo "    本地访问: http://服务器IP:80"
echo "    直连应用: http://服务器IP:3000"
echo ""
echo "下一步:"
echo "  1. 将域名 www.spartdata.com 解析到本服务器 IP"
echo "  2. 证书放入 deploy/ssl/ 并启用 deploy/nginx.conf 中 HTTPS 块"
echo "  3. docker compose logs -f web   # 查看日志"
echo "  4. docker compose restart web   # 重启"
