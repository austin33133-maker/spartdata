#!/usr/bin/env bash
# Sync nginx snippet and reload — fixes /canvas /skills /inspiration/* routing
set -euo pipefail
APP="${1:-/opt/spartdata-web}"
SNIP="/etc/nginx/snippets/spartdata-web.conf"

echo "==> Install nginx snippet"
sudo cp "$APP/deploy/nginx-spartdata-web.conf" "$SNIP"
sudo nginx -t
sudo systemctl reload nginx
echo "==> Done. Test: curl -I https://www.spartdata.com/canvas"
