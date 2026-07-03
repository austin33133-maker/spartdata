#!/bin/bash
# Risk hardening: nginx rate limits for Studio auth + /v1 API.
set -euo pipefail
SPART="/etc/nginx/sites-enabled/spart"
SNIP="/etc/nginx/snippets/spartdata-web.conf"
CONF="/etc/nginx/conf.d/spart-auth-rate-limit.conf"
MARKER="# spartdata-risk-auth"

append_zone() {
  local line="$1"
  local zone
  zone=$(echo "$line" | sed -n 's/.*zone=\([^:]*\):.*/\1/p')
  if [ -n "$zone" ] && grep -rqF "zone=${zone}:" /etc/nginx/ 2>/dev/null; then
    echo "==> skip zone ${zone} (already defined)"
    return
  fi
  grep -qF "$line" "$CONF" 2>/dev/null || echo "$line" | sudo tee -a "$CONF" >/dev/null
}

echo "==> Ensure rate limit zones"
sudo touch "$CONF"
grep -q "spartdata-auth-rate-limit" "$CONF" 2>/dev/null || echo "# spartdata-auth-rate-limit" | sudo tee "$CONF" >/dev/null
append_zone 'limit_req_zone $binary_remote_addr zone=spart_register:10m rate=3r/m;'
append_zone 'limit_req_zone $binary_remote_addr zone=spart_login:10m rate=15r/m;'
append_zone 'limit_req_zone $binary_remote_addr zone=spart_studio_register:10m rate=3r/m;'
append_zone 'limit_req_zone $binary_remote_addr zone=spart_studio_login:10m rate=15r/m;'
append_zone 'limit_req_zone $binary_remote_addr zone=spart_v1_api:10m rate=120r/m;'

echo "==> Patch Studio auth locations in snippet"
APP="${1:-/opt/spartdata-web}"
sudo cp "$APP/deploy/nginx-spartdata-web.conf" "$SNIP"

if [ -f "$SPART" ] && ! grep -q "spartdata-risk-v1" "$SPART"; then
  echo "==> Patch /v1/ rate limit in $SPART"
  python3 << 'PY'
from pathlib import Path
path = Path("/etc/nginx/sites-enabled/spart")
text = path.read_text(encoding="utf-8")
marker = "    # spartdata-risk-v1"
block = """    # spartdata-risk-v1
    location /v1/ {
        limit_req zone=spart_v1_api burst=30 nodelay;
        limit_req_status 429;
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_buffering off;
        proxy_read_timeout 600s;
    }
"""
needle = "    location /v1/ {"
if needle not in text:
    raise SystemExit("WARN: location /v1/ not found")
if marker in text:
    print("==> /v1/ risk block already present")
else:
    start = text.index(needle)
    end = text.index("\n    }", start) + len("\n    }")
    text = text[:start] + block.strip() + "\n\n" + text[end + 1 :]
    path.write_text(text, encoding="utf-8")
    print("==> /v1/ rate limit applied")
PY
fi

sudo nginx -t
sudo systemctl reload nginx
echo "==> Risk nginx hardening done"
