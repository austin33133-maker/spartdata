#!/bin/bash
# Phase 2 orchestrator: MySQL migration, log archive cron, load test, Cloudflare checklist.
set -euo pipefail
APP="${1:-/opt/spartdata-web}"

run() {
  sed -i 's/\r$//' "$APP/deploy/$1" 2>/dev/null || true
  bash "$APP/deploy/$1"
}

echo "========== Phase 2 =========="

echo "==> [1/4] MySQL migration"
run phase2-migrate-to-mysql.sh

echo "==> [2/4] Log archive (dry run)"
run phase2-archive-logs.sh

ARCHIVE_CRON="0 4 * * 0 root $APP/deploy/phase2-archive-logs.sh >> /var/log/spart-log-archive.log 2>&1"
if ! grep -q spart-log-archive /etc/crontab 2>/dev/null; then
  echo "$ARCHIVE_CRON" | sudo tee -a /etc/crontab >/dev/null
  echo "==> Weekly log archive cron installed (Sun 04:00 UTC)"
fi

echo "==> [3/4] Registration load test (local, low volume)"
python3 "$APP/deploy/phase2-loadtest-register.py"

echo "==> [4/4] Restart Studio with MySQL env"
cd "$APP"
pm2 restart spartdata-web --update-env || pm2 restart spartdata-web
pm2 save

echo
echo "========== Cloudflare (manual in dashboard) =========="
echo "  1. Security → WAF → Managed rules ON"
echo "  2. Security → Bots → Bot Fight Mode ON"
echo "  3. Security → Settings → Challenge passage for /api/user/register"
echo "  4. Turnstile widget → add keys to /opt/spartdata-web/.env.local:"
echo "     NEXT_PUBLIC_TURNSTILE_SITE_KEY=..."
echo "     TURNSTILE_SECRET_KEY=..."
echo
echo "Health: curl -H 'Host: www.spartdata.com' http://127.0.0.1:3002/api/health"
echo "Phase 2 complete."
