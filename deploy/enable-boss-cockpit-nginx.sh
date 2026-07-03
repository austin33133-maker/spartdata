#!/usr/bin/env bash
set -euo pipefail

WEB="${WEB_ROOT:-/opt/spartdata-web}"
SITE="/etc/nginx/sites-enabled/spart"
MARKER="spart-boss-redirect"

sudo cp "$WEB/deploy/nginx-boss-subdomain.conf" /etc/nginx/sites-enabled/spart-boss-cockpit
sudo cp "$WEB/deploy/nginx-boss-redirect.conf" /etc/nginx/snippets/spart-boss-redirect.conf

# Remove legacy /boss proxy snippet if present
sudo sed -i '/spart-boss-cockpit.conf/d' "$SITE" 2>/dev/null || true

if ! sudo grep -q "$MARKER" "$SITE" 2>/dev/null; then
  sudo sed -i "/include.*spartdata-web.conf;/a\\    include /etc/nginx/snippets/spart-boss-redirect.conf;  # ${MARKER}" "$SITE"
fi

sudo nginx -t
sudo systemctl reload nginx
echo "OK: boss.spartdata.com → 127.0.0.1:1145"
echo "Add DNS: boss.spartdata.com CNAME www.spartdata.com (Cloudflare proxied)"
