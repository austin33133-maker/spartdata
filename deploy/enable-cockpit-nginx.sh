#!/usr/bin/env bash
set -euo pipefail

WEB="${WEB_ROOT:-/opt/spartdata-web}"
SITE="/etc/nginx/sites-enabled/spart"
MARKER="spart-cockpit-proxy"

sudo cp "$WEB/deploy/nginx-cockpit-proxy.conf" /etc/nginx/snippets/spart-cockpit-proxy.conf

# Remove legacy boss subdomain / redirect snippets
sudo rm -f /etc/nginx/sites-enabled/spart-boss-cockpit
sudo sed -i '/spart-boss-cockpit/d' "$SITE" 2>/dev/null || true
sudo sed -i '/spart-boss-redirect/d' "$SITE" 2>/dev/null || true

if ! sudo grep -q "$MARKER" "$SITE" 2>/dev/null; then
  sudo sed -i "/include.*spartdata-web.conf;/i\\    include /etc/nginx/snippets/spart-cockpit-proxy.conf;  # ${MARKER}" "$SITE"
fi

sudo nginx -t
sudo systemctl reload nginx
echo "OK: https://www.spartdata.com/cockpit/ → NewAPI-Tool"
