#!/bin/bash
# Daily backup — SQLite or MySQL (auto-detect).
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ENV_MYSQL="/opt/spartdata-newapi/.env.mysql"
STUDIO_ENV="/opt/spartdata-web/.env.local"
DEST="/opt/backups/spartdata-newapi"
KEEP_DAYS=14

use_mysql() {
  if [ -f "$ENV_MYSQL" ] && grep -q "PHASE2_MYSQL_DONE=1" "$ENV_MYSQL" 2>/dev/null; then
    return 0
  fi
  if [ -f "$STUDIO_ENV" ] && grep -q "NEWAPI_DB_BACKEND=mysql" "$STUDIO_ENV" 2>/dev/null; then
    return 0
  fi
  return 1
}

mkdir -p "$DEST" 2>/dev/null || sudo mkdir -p "$DEST"
sudo chown ubuntu:ubuntu "$DEST" 2>/dev/null || true

if use_mysql; then
  exec bash "$SCRIPT_DIR/phase3-backup-mysql.sh"
fi

DB="/opt/spartdata-newapi/data/one-api.db"
STAMP=$(date +%Y%m%d-%H%M%S)
OUT="$DEST/one-api-$STAMP.db"

if [ ! -f "$DB" ]; then
  echo "WARN: $DB missing"
  exit 1
fi

echo "==> SQLite backup $DB -> $OUT"
sudo sqlite3 "$DB" ".backup '$OUT'"
sudo chown ubuntu:ubuntu "$OUT"
gzip -f "$OUT"

find "$DEST" -name 'one-api-*.db.gz' -mtime +$KEEP_DAYS -delete 2>/dev/null || true
echo "==> Done ($(ls -1 "$DEST" | wc -l) files in $DEST)"
