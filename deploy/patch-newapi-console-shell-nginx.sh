#!/usr/bin/env bash
# Inject Spart console shell into New API admin HTML (/console/* → :3000).
set -euo pipefail

SPART="/etc/nginx/sites-enabled/spart"
MARKER="# spart-newapi-console-shell-v1"
SHELL_TAG="</head>"
SHELL_INJECT='<link rel="stylesheet" href="/assets/brand/spart-dashboard-shell.css?v=20260702-dash" /><script src="/assets/brand/spart-dashboard-shell.js?v=20260702-dash"></script></head>'

if grep -q "$MARKER" "$SPART" 2>/dev/null; then
  echo "==> Console shell nginx inject already applied"
  exit 0
fi

sudo mkdir -p /tmp/nginx-backups
sudo mv /etc/nginx/sites-enabled/spart.bak-* /tmp/nginx-backups/ 2>/dev/null || true
sudo cp "$SPART" "/tmp/nginx-backups/spart.bak-console-shell-$(date +%Y%m%d-%H%M%S)"

python3 <<PY
from pathlib import Path

path = Path("/etc/nginx/sites-enabled/spart")
text = path.read_text(encoding="utf-8", errors="ignore")
marker = "${MARKER}"
shell_tag = """${SHELL_TAG}"""
shell_inject = """${SHELL_INJECT}"""
inject = f"""        {marker}
        proxy_set_header Accept-Encoding "";
        sub_filter_once on;
        sub_filter_types text/html;
        sub_filter '{shell_tag}' '{shell_inject}';
"""

needle = "        proxy_read_timeout 600s;\n    }"
replacement = f"        proxy_read_timeout 600s;\n{inject}    }}"
count = 0
while needle in text:
    chunk_start = text.rfind("127.0.0.1:3000", 0, text.find(needle))
    if chunk_start < 0:
        break
    text = text.replace(needle, replacement, 1)
    count += 1
    if count >= 12:
        break

if count == 0 or marker not in text:
    raise SystemExit("console shell inject patch failed — manual nginx check")

path.write_text(text, encoding="utf-8")
print(f"patched {count} New API console blocks")
PY

sudo nginx -t
sudo systemctl reload nginx
echo "==> Console shell nginx inject applied"
