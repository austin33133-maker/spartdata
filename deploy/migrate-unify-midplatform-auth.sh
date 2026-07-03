#!/bin/bash
# Unify admin access: drop nginx Basic Auth on midplatform HTML pages.
set -e
SPART="/etc/nginx/sites-enabled/spart"
MARKER="# spartdata-unified-midplatform-auth"

if [ ! -f "$SPART" ]; then
  echo "WARN: $SPART not found; skip"
  exit 0
fi

if grep -q "$MARKER" "$SPART"; then
  echo "==> Unified midplatform auth already applied"
  exit 0
fi

python3 << 'PY'
from pathlib import Path

path = Path("/etc/nginx/sites-enabled/spart")
text = path.read_text(encoding="utf-8")
marker = "# spartdata-unified-midplatform-auth"

old = """    location ~ ^/(admin|founder|ops-hub|launchpad|cn-test|api-console|ops)\\.html$ {
        auth_basic "Spart Internal";
        auth_basic_user_file /etc/nginx/.spart-internal-htpasswd;
        try_files $uri =404;
    }"""

new = f"""    location ~ ^/(admin|founder|ops-hub|launchpad|cn-test|api-console|ops)\\.html$ {{
        {marker}
        try_files $uri =404;
    }}"""

if old not in text:
    raise SystemExit("WARN: midplatform auth block not found; skip patch")

text = text.replace(old, new, 1)
path.write_text(text, encoding="utf-8")
print("==> Removed nginx Basic Auth from midplatform HTML pages")
PY

sudo nginx -t
sudo systemctl reload nginx
echo "==> Done: founder/admin pages no longer require separate Basic Auth password"
