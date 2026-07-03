#!/bin/bash
# Apply production MySQL tuning (docker compose) and rolling restart.
set -euo pipefail
APP=/opt/spartdata-newapi
COMPOSE="$APP/docker-compose.yml"
ENV_FILE="$APP/.env.mysql"
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"

if [ ! -f "$ENV_FILE" ]; then
  echo "WARN: MySQL not configured — skip tune"
  exit 0
fi

echo "==> Update compose with production MySQL settings"
sudo cp "$SCRIPT_DIR/phase2/docker-compose.yml" "$COMPOSE"

# Patch tuning flags in place (idempotent)
sudo python3 << 'PY'
from pathlib import Path
p = Path("/opt/spartdata-newapi/docker-compose.yml")
text = p.read_text(encoding="utf-8")
old = """      - --max_connections=500
      - --innodb_buffer_pool_size=256M"""
new = """      - --max_connections=1000
      - --innodb_buffer_pool_size=512M
      - --innodb_flush_log_at_trx_commit=2
      - --slow_query_log=1
      - --long_query_time=2"""
if old in text:
    text = text.replace(old, new)
elif "--innodb_buffer_pool_size=512M" not in text:
    raise SystemExit("WARN: compose format changed — manual tune needed")
p.write_text(text, encoding="utf-8")
print("==> Tuning flags applied")
PY

echo "==> Recreate MySQL container (data volume preserved)"
set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
set +a
sudo docker compose -f "$COMPOSE" --env-file "$ENV_FILE" up -d mysql
echo "    waiting for healthy..."
for i in $(seq 1 60); do
  if sudo docker compose -f "$COMPOSE" ps mysql 2>/dev/null | grep -q "(healthy)"; then
    echo "==> MySQL tuned and healthy"
    exit 0
  fi
  sleep 2
done
echo "WARN: MySQL health check timeout"
exit 1
