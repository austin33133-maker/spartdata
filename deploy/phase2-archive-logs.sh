#!/bin/bash
# Archive old New API usage logs (keep recent N days).
set -euo pipefail
KEEP_DAYS="${LOG_KEEP_DAYS:-90}"
ARCHIVE_DIR="/opt/backups/spartdata-newapi/log-archive"
CUTOFF=$(date -d "-${KEEP_DAYS} days" +%s 2>/dev/null || date -v-${KEEP_DAYS}d +%s)

mkdir -p "$ARCHIVE_DIR"

if [ -f /opt/spartdata-newapi/.env.mysql ] && grep -q PHASE2_MYSQL_DONE=1 /opt/spartdata-newapi/.env.mysql 2>/dev/null; then
  set -a
  # shellcheck disable=SC1091
  source /opt/spartdata-newapi/.env.mysql
  set +a
  BEFORE=$(mysql -h127.0.0.1 -P3307 -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE" -N -e "SELECT COUNT(*) FROM logs WHERE created_at < $CUTOFF;" 2>/dev/null || echo 0)
  if [ "${BEFORE:-0}" -gt 0 ]; then
    STAMP=$(date +%Y%m%d)
    mysql -h127.0.0.1 -P3307 -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE" -N -B -e \
      "SELECT * FROM logs WHERE created_at < $CUTOFF LIMIT 50000;" \
      > "$ARCHIVE_DIR/logs-$STAMP.tsv" 2>/dev/null || true
    mysql -h127.0.0.1 -P3307 -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE" -e \
      "DELETE FROM logs WHERE created_at < $CUTOFF LIMIT 50000;" 2>/dev/null || true
    echo "==> MySQL archived/deleted batch (older than ${KEEP_DAYS}d), had $BEFORE old rows"
  else
    echo "==> MySQL: no logs older than ${KEEP_DAYS} days"
  fi
else
  DB="/opt/spartdata-newapi/data/one-api.db"
  BEFORE=$(sudo sqlite3 "$DB" "SELECT COUNT(*) FROM logs WHERE created_at < $CUTOFF;" 2>/dev/null || echo 0)
  if [ "${BEFORE:-0}" -gt 0 ]; then
    STAMP=$(date +%Y%m%d)
    sudo sqlite3 "$DB" -header -csv "SELECT * FROM logs WHERE created_at < $CUTOFF LIMIT 50000;" \
      > "$ARCHIVE_DIR/logs-$STAMP.csv" 2>/dev/null || true
    sudo sqlite3 "$DB" "DELETE FROM logs WHERE created_at < $CUTOFF LIMIT 50000;" 2>/dev/null || true
    echo "==> SQLite archived/deleted batch, had $BEFORE old rows"
  else
    echo "==> SQLite: no logs older than ${KEEP_DAYS} days"
  fi
fi

find "$ARCHIVE_DIR" -type f -mtime +180 -delete 2>/dev/null || true
