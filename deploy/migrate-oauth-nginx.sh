#!/usr/bin/env bash
# Ensure /oauth/* routes to Spart Studio (OAuth callback page).
set -euo pipefail

SNIPPET="${1:-/etc/nginx/snippets/spartdata-web.conf}"
WEB_CONF="/opt/spartdata-web/deploy/nginx-spartdata-web.conf"
MARKER="# spartdata-oauth-callback"

if [ ! -f "$SNIPPET" ] && [ -f "$WEB_CONF" ]; then
  SNIPPET="$WEB_CONF"
fi

if [ ! -f "$SNIPPET" ]; then
  echo "WARN: nginx snippet not found"
  exit 0
fi

if grep -q "$MARKER" "$SNIPPET" 2>/dev/null; then
  echo "==> OAuth nginx route already present"
  exit 0
fi

if grep -q "location \^~ /oauth/" "$SNIPPET" 2>/dev/null; then
  echo "==> /oauth/ location exists (no marker)"
  exit 0
fi

sudo cp "$SNIPPET" "${SNIPPET}.bak-oauth-$(date +%Y%m%d-%H%M%S)"

sudo tee -a "$SNIPPET" >/dev/null <<'NGINX'

# spartdata-oauth-callback — Studio OAuth return path
location ^~ /oauth/ {
    proxy_pass http://127.0.0.1:3002;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
NGINX

echo "==> Added /oauth/ → Studio (3002)"
sudo nginx -t && sudo systemctl reload nginx
echo "==> nginx reloaded"
