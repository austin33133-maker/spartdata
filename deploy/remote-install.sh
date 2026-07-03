#!/usr/bin/env bash
set -euo pipefail
# Run on server as ubuntu after code is in /opt/spartdata-web

APP_DIR="/opt/spartdata-web"
PORT=3002
cd "$APP_DIR"

if [ ! -f .env.production ]; then
  cat > .env.production <<EOF
NEXT_PUBLIC_API_BASE_URL=https://www.spartdata.com/v1
NEXT_PUBLIC_SITE_URL=https://www.spartdata.com
SPART_API_KEY=
EOF
fi

set -a
source .env.production
set +a

echo "==> npm install..."
npm install

echo "==> npm run build..."
npm run build

echo "==> PM2 start on port $PORT..."
pm2 delete spartdata-web 2>/dev/null || true
PORT=$PORT pm2 start node_modules/next/dist/bin/next --name spartdata-web -- start -p $PORT
pm2 save

echo "==> Nginx snippet..."
sudo cp deploy/nginx-spartdata-web.conf /etc/nginx/snippets/spartdata-web.conf
if ! sudo grep -q 'spartdata-web.conf' /etc/nginx/sites-enabled/spart 2>/dev/null; then
  sudo sed -i '/location = \/ {/i \    include /etc/nginx/snippets/spartdata-web.conf;' /etc/nginx/sites-enabled/spart
fi
sudo nginx -t && sudo systemctl reload nginx

echo "==> Done!"
echo "    https://www.spartdata.com/          — 创作平台首页"
echo "    https://www.spartdata.com/generate   — 在线生图"
echo "    https://www.spartdata.com/viphome    — 会员中心"
curl -s -o /dev/null -w "    Health: HTTP %{http_code}\n" http://127.0.0.1:$PORT/ || true
