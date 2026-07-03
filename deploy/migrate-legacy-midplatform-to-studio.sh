#!/bin/bash
# Legacy midplatform HTML (ops/founder/admin) → Studio /admin (one login).
set -e
SPART="/etc/nginx/sites-enabled/spart"
MARKER="# spartdata-midplatform-to-studio"

if [ ! -f "$SPART" ]; then
  echo "WARN: $SPART not found; skip"
  exit 0
fi

if grep -q "$MARKER" "$SPART"; then
  echo "==> Midplatform → Studio redirects already applied"
  exit 0
fi

python3 << 'PY'
import re
from pathlib import Path

path = Path("/etc/nginx/sites-enabled/spart")
text = path.read_text(encoding="utf-8")
marker = "# spartdata-midplatform-to-studio"

old = """    location ~ ^/(admin|founder|ops-hub|launchpad|cn-test|api-console|ops)\\.html$ {
        # spartdata-unified-midplatform-auth
        try_files $uri =404;
    }"""

# Also handle block without unified marker
old2 = """    location ~ ^/(admin|founder|ops-hub|launchpad|cn-test|api-console|ops)\\.html$ {
        auth_basic "Spart Internal";
        auth_basic_user_file /etc/nginx/.spart-internal-htpasswd;
        try_files $uri =404;
    }"""

new = f"""    {marker}
    location = /ops.html {{ return 302 https://www.spartdata.com/login?next=/admin; }}
    location = /founder.html {{ return 302 https://www.spartdata.com/admin; }}
    location = /admin.html {{ return 302 https://www.spartdata.com/admin; }}
    location = /ops-hub.html {{ return 302 https://www.spartdata.com/admin; }}
    location = /api-console.html {{ return 302 https://www.spartdata.com/admin; }}
    location ~ ^/(launchpad|cn-test)\\.html$ {{
        try_files $uri =404;
    }}"""

if old in text:
    text = text.replace(old, new, 1)
elif old2 in text:
    text = text.replace(old2, new, 1)
else:
    raise SystemExit("WARN: midplatform html block not found; skip")

path.write_text(text, encoding="utf-8")
print("==> Legacy ops/founder/admin.html → Studio /admin")
PY

sudo nginx -t
sudo systemctl reload nginx
echo "==> Done: one login at Studio (max-1688 / spartdata-boss) → /admin"
