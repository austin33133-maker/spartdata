#!/bin/bash
# MySQL logical backup via docker exec + gzip + retention.
set -euo pipefail
ENV_FILE="/opt/spartdata-newapi/.env.mysql"
DEST="/opt/backups/spartdata-newapi/mysql"
KEEP_DAYS=14
CONTAINER="${MYSQL_CONTAINER:-spartdata-mysql}"

if [ ! -f "$ENV_FILE" ]; then
  echo "ERROR: $ENV_FILE missing — run Phase 2 migration first"
  exit 1
fi

set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
set +a

mkdir -p "$DEST" 2>/dev/null || sudo mkdir -p "$DEST"
sudo chown ubuntu:ubuntu "$DEST" 2>/dev/null || true

STAMP=$(date +%Y%m%d-%H%M%S)
OUT="$DEST/spartdata_newapi-$STAMP.sql"

if ! sudo docker ps --format '{{.Names}}' | grep -qx "$CONTAINER"; then
  echo "ERROR: container $CONTAINER not running"
  exit 1
fi

echo "==> MySQL dump -> $OUT"
sudo docker exec "$CONTAINER" mysqldump \
  -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" \
  --single-transaction --quick --routines --triggers --no-tablespaces \
  "$MYSQL_DATABASE" > "$OUT"
gzip -f "$OUT"

find "$DEST" -name 'spartdata_newapi-*.sql.gz' -mtime +$KEEP_DAYS -delete 2>/dev/null || true
COUNT=$(ls -1 "$DEST"/*.sql.gz 2>/dev/null | wc -l || echo 0)
echo "==> Done ($COUNT backups in $DEST)"
