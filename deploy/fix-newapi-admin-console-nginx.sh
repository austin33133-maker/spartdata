#!/usr/bin/env bash
# Proxy New API admin console routes at /console/* (before customer console → :3001).
set -euo pipefail

SPART="/etc/nginx/sites-enabled/spart"
MARKER="# spart-newapi-admin-console-v1"

if grep -q "$MARKER" "$SPART" 2>/dev/null; then
  echo "==> New API admin /console/* proxy already applied"
  exit 0
fi

sudo cp "$SPART" "${SPART}.bak-newapi-console-$(date +%Y%m%d-%H%M%S)"

python3 <<PY
from pathlib import Path

path = Path("/etc/nginx/sites-enabled/spart")
text = path.read_text(encoding="utf-8", errors="ignore")
marker = "${MARKER}"
anchor = "    location ^~ /console/ {"

block = f"""    # {marker} — New API admin console (must precede customer /console/ → :3001)
    location = /console/channel {{
        proxy_pass http://127.0.0.1:3000/console/channel;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_buffering off;
        proxy_read_timeout 600s;
        add_header Cache-Control "no-store, no-cache, must-revalidate" always;
    }}
    location ^~ /console/user {{
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_buffering off;
        proxy_read_timeout 600s;
    }}
    location ^~ /console/setting {{
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_buffering off;
        proxy_read_timeout 600s;
    }}
    location ^~ /console/token {{
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_buffering off;
        proxy_read_timeout 600s;
    }}
    location ^~ /console/log {{
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_buffering off;
        proxy_read_timeout 600s;
    }}
    location ^~ /console/detail {{
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_buffering off;
        proxy_read_timeout 600s;
    }}
    location ^~ /console/midjourney {{
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_buffering off;
        proxy_read_timeout 600s;
    }}
    location ^~ /console/task {{
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_buffering off;
        proxy_read_timeout 600s;
    }}
    location ^~ /console/topup {{
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_buffering off;
        proxy_read_timeout 600s;
    }}

"""

if anchor not in text:
    raise SystemExit("console catch-all block not found")
if marker in text:
    print("marker already present")
else:
    text = text.replace(anchor, block + anchor, 1)
    path.write_text(text, encoding="utf-8")
    print("inserted New API admin /console/* proxy")
PY

sudo nginx -t
sudo systemctl reload nginx
echo "==> Verify /console/channel"
curl -s -o /dev/null -w "console_channel:%{http_code}\n" https://www.spartdata.com/console/channel
