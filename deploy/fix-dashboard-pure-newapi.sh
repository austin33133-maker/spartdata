#!/bin/bash
# Remove Spart dashboard shell injection — serve pure New API console HTML.
set -euo pipefail

NGINX_SITE="/etc/nginx/sites-enabled/spart"
MARKER="# spartdata-pure-newapi-dashboard"

if grep -q "$MARKER" "$NGINX_SITE" 2>/dev/null; then
  echo "==> Pure New API dashboard already applied"
  exit 0
fi

BACKUP="/tmp/spart.bak-pure-dash-$(date +%Y%m%d-%H%M%S)"
sudo cp "$NGINX_SITE" "$BACKUP"

python3 << 'PY'
from pathlib import Path

path = Path("/etc/nginx/sites-enabled/spart")
text = path.read_text()
marker = "# spartdata-pure-newapi-dashboard"

old = """    location ^~ /dashboard/ {
        auth_request /_internal/dashboard-auth-check;
        error_page 401 = @dashboard_login;
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_buffering off;
        proxy_read_timeout 600s;
        proxy_set_header Accept-Encoding "";
        add_header Cache-Control "no-store, no-cache, must-revalidate" always;
        sub_filter_once on;
        sub_filter_types text/html;
        sub_filter 'New API' 'Spart Data Console';
        sub_filter '<title>New API</title>' '<title>Spart Data Console</title>';
        sub_filter '</head>' '<link rel="stylesheet" href="/assets/brand/spart-dashboard-shell.css?v=20260616-dash" /><script src="/assets/brand/spart-dashboard-shell.js?v=20260616-dash"></script></head>';
    }"""

new = """    location ^~ /dashboard/ {
        # spartdata-pure-newapi-dashboard — no sub_filter / shell injection
        auth_request /_internal/dashboard-auth-check;
        error_page 401 = @dashboard_login;
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_buffering off;
        proxy_read_timeout 600s;
        add_header Cache-Control "no-store, no-cache, must-revalidate" always;
    }"""

if old not in text:
    raise SystemExit("dashboard block not found; manual nginx edit required")

text = text.replace(old, new, 1)
path.write_text(text)
print("nginx patched: pure New API dashboard")
PY

sudo nginx -t
sudo systemctl reload nginx
echo "==> Done. /dashboard/* now serves unmodified New API console."
