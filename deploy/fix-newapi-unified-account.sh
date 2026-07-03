#!/usr/bin/env bash
# One account: New API console paths + dashboard shell bridge on nginx.
set -euo pipefail

WEB="${1:-/opt/spartdata-web}"
cd "$WEB"

if [ -f deploy/fix-newapi-admin-console-nginx.sh ]; then
  sed -i 's/\r$//' deploy/fix-newapi-admin-console-nginx.sh
  sudo bash deploy/fix-newapi-admin-console-nginx.sh || true
fi

if [ -f deploy/fix-admin-cockpit-nginx.sh ]; then
  sed -i 's/\r$//' deploy/fix-admin-cockpit-nginx.sh
  sudo bash deploy/fix-admin-cockpit-nginx.sh || true
fi

if [ -f deploy/sync-dashboard-shell.sh ]; then
  sed -i 's/\r$//' deploy/sync-dashboard-shell.sh
  bash deploy/sync-dashboard-shell.sh
fi

sudo python3 <<'PY' 2>/dev/null || true
from pathlib import Path
p = Path("/etc/nginx/sites-enabled/spart")
text = p.read_text(encoding="utf-8", errors="ignore")
if "location ^~ /console/topup" in text:
    print("console/topup nginx already present")
else:
    anchor = "    location ^~ /console/ {"
    block = """    location ^~ /console/topup {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_buffering off;
        proxy_read_timeout 600s;
    }

"""
    if anchor in text:
        p.write_text(text.replace(anchor, block + anchor, 1), encoding="utf-8")
        print("patched console/topup nginx")
PY
sudo nginx -t && sudo systemctl reload nginx

echo "==> New API unified account nginx/assets applied"
