#!/bin/bash
# One-shot production hardening — run after deploy.
set -euo pipefail
APP="${1:-/opt/spartdata-web}"

run() {
  local script="$1"
  if [ -f "$APP/deploy/$script" ]; then
    sed -i 's/\r$//' "$APP/deploy/$script"
    bash "$APP/deploy/$script"
  fi
}

echo "========== Spart launch hardening =========="
run migrate-auth-rate-limit.sh
run harden-newapi-options.sh
run backup-newapi-db.sh

CRON_LINE="0 3 * * * root $APP/deploy/backup-newapi-db.sh >> /var/log/spart-backup.log 2>&1"
if ! grep -q spart-backup.log /etc/crontab 2>/dev/null; then
  echo "==> Install daily backup cron (03:00 UTC)"
  echo "$CRON_LINE" | sudo tee -a /etc/crontab >/dev/null
fi

echo "==> Health check"
curl -sf -H 'Host: www.spartdata.com' http://127.0.0.1:3002/api/health | head -c 200 || echo "(health pending restart)"
echo
echo "==> Hardening complete"
echo "Optional: set TURNSTILE_SECRET_KEY + NEXT_PUBLIC_TURNSTILE_SITE_KEY in .env.local then pm2 restart"
