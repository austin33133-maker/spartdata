#!/usr/bin/env bash
# Route /login and /signup to Spart Studio (3002) instead of New API sign-in page.
set -euo pipefail

SPART=/etc/nginx/sites-enabled/spart
MARKER="# spartdata-auth-studio"

if [ ! -f "$SPART" ]; then
  echo "WARN: $SPART not found; skip auth migration"
  exit 0
fi

python3 <<'PY'
from pathlib import Path
import re

SPART = Path("/etc/nginx/sites-enabled/spart")
text = SPART.read_text(encoding="utf-8", errors="ignore")
MARKER = "# spartdata-auth-studio"

if MARKER in text:
    print("==> Auth → Studio already applied")
    raise SystemExit(0)

login_replacement = f"""    location = /login {{
        {MARKER}
        proxy_pass http://127.0.0.1:3002/login;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_read_timeout 120s;
    }}
"""

signup_replacement = f"""    location = /signup {{
        {MARKER}
        proxy_pass http://127.0.0.1:3002/register;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto https;
        proxy_read_timeout 120s;
    }}
"""

login_pattern = r"    location = /login \{[^}]*proxy_pass http://127\.0\.0\.1:3000/sign-in;[^}]*\}\n"
signup_pattern = r"    location = /signup \{[^}]*proxy_pass http://127\.0\.0\.1:3000/register;[^}]*\}\n"

if re.search(login_pattern, text, flags=re.S):
    text = re.sub(login_pattern, login_replacement, text, count=1)
    print("==> Patched /login → Studio")
else:
    print("WARN: /login block not found")

if re.search(signup_pattern, text, flags=re.S):
    text = re.sub(signup_pattern, signup_replacement, text, count=1)
    print("==> Patched /signup → Studio")
else:
    print("WARN: /signup block not found")

SPART.write_text(text, encoding="utf-8")
PY

echo "==> Test & reload nginx"
sudo nginx -t
sudo systemctl reload nginx
echo "==> Done: /login & /signup → Spart Studio modal"
