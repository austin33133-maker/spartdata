#!/bin/bash
# Sync MySQL credentials from .env.mysql into Studio .env.local (idempotent).
set -euo pipefail
ENV_MYSQL="/opt/spartdata-newapi/.env.mysql"
STUDIO="/opt/spartdata-web/.env.local"

if [ ! -f "$ENV_MYSQL" ]; then
  echo "WARN: $ENV_MYSQL missing"
  exit 0
fi

set -a
# shellcheck disable=SC1090
source "$ENV_MYSQL"
set +a

touch "$STUDIO"
python3 << PY
from pathlib import Path
p = Path("$STUDIO")
lines = p.read_text(encoding="utf-8").splitlines() if p.exists() else []
keys = {
    "NEWAPI_DB_BACKEND": "mysql",
    "NEWAPI_MYSQL_HOST": "127.0.0.1",
    "NEWAPI_MYSQL_PORT": "3307",
    "NEWAPI_MYSQL_USER": "$MYSQL_USER",
    "NEWAPI_MYSQL_PASSWORD": "$MYSQL_PASSWORD",
    "NEWAPI_MYSQL_DATABASE": "$MYSQL_DATABASE",
}
out = []
seen = set()
for line in lines:
    k = line.split("=", 1)[0].strip() if "=" in line and not line.strip().startswith("#") else None
    if k in keys:
        out.append(f"{k}={keys[k]}")
        seen.add(k)
    else:
        out.append(line)
for k, v in keys.items():
    if k not in seen:
        out.append(f"{k}={v}")
p.write_text("\n".join(out).rstrip() + "\n", encoding="utf-8")
print("==> Synced MySQL env to $STUDIO")
PY
