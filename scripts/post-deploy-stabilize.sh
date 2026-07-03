#!/usr/bin/env bash
# Run after every deploy — keeps nginx + showcase + standalone in sync.
set -euo pipefail

APP="${1:-/opt/spartdata-web}"
cd "$APP"

echo "== stabilize: nginx snippet fixes =="
if [ -f scripts/fix-nginx-ai-chat.py ]; then
  sudo python3 scripts/fix-nginx-ai-chat.py
fi
if [ -f scripts/fix-nginx-showcase-tryfiles.py ]; then
  sudo python3 scripts/fix-nginx-showcase-tryfiles.py
fi

echo "== stabilize: sync showcase assets =="
if [ -d "$APP/public/showcase" ]; then
  mkdir -p "$APP/.next/standalone/public/showcase"
  cp -r "$APP/public/showcase/"* "$APP/.next/standalone/public/showcase/" 2>/dev/null || true
  PNG_COUNT=$(ls -1 "$APP/public/showcase"/*.png 2>/dev/null | wc -l || echo 0)
  echo "showcase png count: $PNG_COUNT"
fi

echo "== stabilize: reload nginx =="
sudo nginx -t
sudo systemctl reload nginx

echo "== stabilize: smoke checks =="
curl -sf -o /dev/null -w "health %{http_code}\n" http://127.0.0.1:3002/api/health
curl -sf -o /dev/null -w "showcase %{http_code}\n" -H "Host: www.spartdata.com" http://127.0.0.1/showcase/w-tea.png
curl -sf -o /dev/null -w "homepage %{http_code}\n" http://127.0.0.1:3002/
COUNT=$(curl -sf http://127.0.0.1:3002/api/studio/showcase | python3 -c "import sys,json; print(json.load(sys.stdin).get('count',0))" 2>/dev/null || echo 0)
echo "showcase api count: $COUNT"

echo "== stabilize OK =="
