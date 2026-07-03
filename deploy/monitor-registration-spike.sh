#!/bin/bash
# Alert when registration velocity exceeds threshold (cron every 15 min).
set -euo pipefail
ENV_FILE="/opt/spartdata-newapi/.env.mysql"
LOG="/var/log/spart-registration-monitor.log"
STATE="/var/lib/spart-registration-count.state"
THRESHOLD="${REGISTER_SPIKE_THRESHOLD:-8}"

if [ ! -f "$ENV_FILE" ]; then
  exit 0
fi

set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
set +a
export MYSQL_HOST=127.0.0.1
export MYSQL_PORT=3307

COUNT=$(python3 /opt/spartdata-web/deploy/phase2-mysql-query.py \
  "SELECT COUNT(*) AS c FROM users" 2>/dev/null | python3 -c "import sys,json; print(json.load(sys.stdin)[0]['c'])" 2>/dev/null || echo 0)

PREV=$(cat "$STATE" 2>/dev/null || echo 0)
DELTA=$((COUNT - PREV))
echo "$COUNT" | sudo tee "$STATE" >/dev/null

STAMP=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
echo "[$STAMP] total=$COUNT delta_15m=$DELTA threshold=$THRESHOLD" >> "$LOG"

if [ "$DELTA" -gt "$THRESHOLD" ]; then
  MSG="ALERT spartdata: +$DELTA registrations in 15min (total $COUNT)"
  echo "$MSG" | tee -a "$LOG"
  if [ -n "${REGISTRATION_ALERT_WEBHOOK:-}" ]; then
    curl -sf -X POST "$REGISTRATION_ALERT_WEBHOOK" \
      -H "Content-Type: application/json" \
      -d "{\"text\":\"$MSG\"}" >/dev/null || true
  fi
fi

if [ "${AUTO_CLEANUP_BOTS:-0}" = "1" ]; then
  python3 /opt/spartdata-web/deploy/phase3-cleanup-test-users.py >> "$LOG" 2>&1 || true
fi
