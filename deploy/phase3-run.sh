#!/bin/bash
# Phase 3 orchestrator: tune, backup, audit, load test, cleanup.
set -euo pipefail
APP="${1:-/opt/spartdata-web}"

run() {
  sed -i 's/\r$//' "$APP/deploy/$1" 2>/dev/null || true
  bash "$APP/deploy/$1"
}

echo "========== Phase 3 — scale & launch readiness =========="

echo "==> [1/7] MySQL production tuning"
run phase3-mysql-tune.sh || echo "WARN: tune skipped or failed"

echo "==> [2/8] Sync Studio MySQL env"
run phase3-sync-mysql-env.sh

echo "==> [3/8] MySQL backup (first run)"
run phase3-backup-mysql.sh

echo "==> [4/8] Restore drill"
python3 "$APP/deploy/phase3-restore-drill.py" || echo "WARN: restore drill failed"

echo "==> [5/8] Update daily backup cron"
CRON_LINE="0 3 * * * root $APP/deploy/backup-newapi-db.sh >> /var/log/spart-backup.log 2>&1"
if grep -q spart-backup /etc/crontab 2>/dev/null; then
  echo "    daily backup cron already installed"
else
  echo "$CRON_LINE" | sudo tee -a /etc/crontab >/dev/null
  echo "    installed daily backup at 03:00 UTC"
fi

echo "==> [6/8] Capacity load test"
export MYSQL_PORT=3307
if [ -f /opt/spartdata-newapi/.env.mysql ]; then
  set -a
  # shellcheck disable=SC1091
  source /opt/spartdata-newapi/.env.mysql
  set +a
  export MYSQL_HOST=127.0.0.1
fi
python3 -m pip install -q pymysql 2>/dev/null || true
python3 "$APP/deploy/phase3-loadtest-capacity.py"

echo "==> [7/8] Cleanup test users"
python3 "$APP/deploy/phase3-cleanup-test-users.py"

echo "==> [8/8] Pre-launch audit + Turnstile check"
run phase3-turnstile-check.sh
cd "$APP"
pm2 restart spartdata-web --update-env || pm2 restart spartdata-web
pm2 save
sleep 3
python3 "$APP/deploy/phase3-prelaunch-audit.py" || AUDIT_RC=$?

echo
echo "========== Cloudflare (manual) =========="
echo "  WAF managed rules ON | Bot Fight Mode ON | Turnstile keys in .env.local"
echo
echo "Health: curl -H 'Host: www.spartdata.com' http://127.0.0.1:3002/api/health"
echo "Phase 3 complete."
exit "${AUDIT_RC:-0}"
