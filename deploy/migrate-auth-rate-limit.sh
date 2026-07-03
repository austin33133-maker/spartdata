#!/bin/bash
# Nginx rate limits on New API auth endpoints (defense in depth).
set -e
SPART="/etc/nginx/sites-enabled/spart"
CONF="/etc/nginx/conf.d/spart-auth-rate-limit.conf"
MARKER="# spartdata-auth-rate-limit"

if [ ! -f "$SPART" ]; then
  echo "WARN: $SPART not found"
  exit 0
fi

if grep -q "$MARKER" "$SPART"; then
  echo "==> Auth rate limits already applied"
  exit 0
fi

echo "$MARKER" | sudo tee "$CONF" >/dev/null
sudo tee -a "$CONF" >/dev/null << 'EOF'
limit_req_zone $binary_remote_addr zone=spart_register:10m rate=3r/m;
limit_req_zone $binary_remote_addr zone=spart_login:10m rate=15r/m;
EOF

python3 << 'PY'
from pathlib import Path

path = Path("/etc/nginx/sites-enabled/spart")
text = path.read_text(encoding="utf-8")
marker = "# spartdata-auth-rate-limit"

auth_block = f"""    {marker}
    location = /api/user/register {{
        limit_req zone=spart_register burst=2 nodelay;
        limit_req_status 429;
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_buffering off;
        client_max_body_size 64k;
    }}
    location = /api/user/login {{
        limit_req zone=spart_login burst=5 nodelay;
        limit_req_status 429;
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_buffering off;
        client_max_body_size 64k;
    }}
"""

needle = "    location /api/ {"
if needle not in text:
    raise SystemExit("WARN: location /api/ not found")
text = text.replace(needle, auth_block + "\n" + needle, 1)
path.write_text(text, encoding="utf-8")
print("==> Added nginx rate limits for /api/user/register and /api/user/login")
PY

sudo nginx -t
sudo systemctl reload nginx
