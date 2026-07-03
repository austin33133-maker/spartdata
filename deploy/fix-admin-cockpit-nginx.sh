#!/usr/bin/env bash
# /admin → New API: keep /dashboard prefix (SPA routes), open access (no SpartData login gate).
set -euo pipefail

SPART="/etc/nginx/sites-enabled/spart"
COCKPIT="/etc/nginx/snippets/spart-cockpit-proxy.conf"
PREFIX_MARKER="# spart-admin-cockpit-fix-v1"
OPEN_MARKER="# spart-admin-open-dashboard-v1"
KEEP_PREFIX_MARKER="# spart-dashboard-keep-prefix-v1"

echo "==> Fix dashboard proxy (keep /dashboard prefix for New API SPA)"
sudo mkdir -p /tmp/nginx-backups
sudo mv /etc/nginx/sites-enabled/spart.bak-* /tmp/nginx-backups/ 2>/dev/null || true
sudo cp "$SPART" "${SPART}.bak-admin-cockpit-$(date +%Y%m%d-%H%M%S)"

python3 <<PY
from pathlib import Path
import re

path = Path("/etc/nginx/sites-enabled/spart")
text = path.read_text(encoding="utf-8", errors="ignore")
prefix_marker = "${PREFIX_MARKER}"
open_marker = "${OPEN_MARKER}"
keep_marker = "${KEEP_PREFIX_MARKER}"
changed = False

# New API SPA expects browser path /dashboard/* — do NOT strip prefix on proxy_pass.
dash_block = re.search(
    r"(    location \^~ /dashboard/ \{.*?^\    \})",
    text,
    re.MULTILINE | re.DOTALL,
)
if dash_block:
    block = dash_block.group(1)
    new_block = block
    if prefix_marker not in new_block:
        new_block = new_block.replace(
            "    location ^~ /dashboard/ {",
            f"    location ^~ /dashboard/ {{\n        {prefix_marker}\n        {open_marker}\n        {keep_marker}",
            1,
        )
        changed = True
    if "proxy_pass http://127.0.0.1:3000/;" in new_block:
        new_block = new_block.replace(
            "proxy_pass http://127.0.0.1:3000/;",
            "proxy_pass http://127.0.0.1:3000;",
            1,
        )
        changed = True
    for line in (
        "        auth_request /_internal/dashboard-auth-check;\n",
        "        error_page 401 = @dashboard_login;\n",
    ):
        if line in new_block:
            new_block = new_block.replace(line, "")
            changed = True
    if new_block != block:
        text = text.replace(block, new_block, 1)

if "return 301 https://www.spartdata.com/dashboard/overview;" in text:
    text = text.replace(
        "return 301 https://www.spartdata.com/dashboard/overview;",
        "return 301 https://www.spartdata.com/dashboard/console/channel;",
    )
    changed = True

if changed:
    path.write_text(text, encoding="utf-8")
    print("patched dashboard: keep prefix + open access")
else:
    print("dashboard keep-prefix proxy already configured")
PY

echo "==> Sync cockpit nginx snippet"
WEB="/opt/spartdata-web"
if [ -f "$WEB/deploy/nginx-cockpit-proxy.conf" ]; then
  sudo cp "$WEB/deploy/nginx-cockpit-proxy.conf" "$COCKPIT"
fi

echo "==> nginx -t && reload"
sudo mv /etc/nginx/sites-enabled/spart.bak-* /tmp/nginx-backups/ 2>/dev/null || true
sudo nginx -t
sudo systemctl reload nginx

echo "==> Verify"
curl -s -o /dev/null -w "dashboard_channel:%{http_code}\n" https://www.spartdata.com/dashboard/console/channel || true
curl -s -o /dev/null -w "api_preheat_root:%{http_code}\n" https://www.spartdata.com/api/preheat/status
curl -s https://www.spartdata.com/cockpit/api/preheat/status | head -c 80
echo
echo "==> Admin/cockpit nginx fix applied"
