#!/usr/bin/env bash
# One-shot launch finish: Turnstile keys + rebuild (NEXT_PUBLIC) + PM2 + nginx + smoke tests.
set -euo pipefail

APP=/opt/spartdata-web
ENV="$APP/.env.local"
SITE_KEY="0x4AAAAAADqtznbm7u2sUrA9"
SECRET_KEY="0x4AAAAAADqtzmy9ItI7PjJdSox50CnmR90"
# 两个域名共用一个 Widget（须在 Cloudflare 里给 Spartdata.com Widget 添加 www + apex 两个 hostname）
SITE_KEY_WWW="$SITE_KEY"
SECRET_KEY_WWW="$SECRET_KEY"
SITE_KEY_APEX="$SITE_KEY"
SECRET_KEY_APEX="$SECRET_KEY"

touch "$ENV"
upsert() {
  local key="$1" val="$2"
  if grep -q "^${key}=" "$ENV" 2>/dev/null; then
    sed -i "s|^${key}=.*|${key}=${val}|" "$ENV"
  else
    echo "${key}=${val}" >> "$ENV"
  fi
}

echo "==> 1/5 Turnstile + strict registration"
upsert TURNSTILE_SITE_KEY "$SITE_KEY"
upsert TURNSTILE_SITE_KEY_WWW "$SITE_KEY_WWW"
upsert TURNSTILE_SITE_KEY_APEX "$SITE_KEY_APEX"
upsert NEXT_PUBLIC_TURNSTILE_SITE_KEY_WWW "$SITE_KEY_WWW"
upsert NEXT_PUBLIC_TURNSTILE_SITE_KEY_APEX "$SITE_KEY_APEX"
upsert NEXT_PUBLIC_TURNSTILE_SITE_KEY "$SITE_KEY"
upsert TURNSTILE_SECRET_KEY_WWW "$SECRET_KEY_WWW"
upsert TURNSTILE_SECRET_KEY_APEX "$SECRET_KEY_APEX"
upsert TURNSTILE_SECRET_KEY "$SECRET_KEY"
upsert REGISTRATION_STRICT "1"

echo "==> 2/5 Rebuild Next.js (embed NEXT_PUBLIC_* at build time)"
cd "$APP"
npm install --prefer-offline 2>/dev/null || npm install
rm -rf .next
npm run build

echo "==> 3/5 Restart PM2 on :3002"
pm2 restart spartdata-web --update-env || pm2 start ecosystem.config.js --only spartdata-web
pm2 save
sleep 3

echo "==> 4/5 Nginx launch blockers"
if [ -f "$APP/deploy/fix-launch-blockers.sh" ]; then
  sed -i 's/\r$//' "$APP/deploy/fix-launch-blockers.sh"
  bash "$APP/deploy/fix-launch-blockers.sh"
fi

echo "==> 5/5 Smoke tests"
# Turnstile site key must appear in client bundle
if grep -rq "$SITE_KEY" "$APP/.next/static/chunks/" 2>/dev/null; then
  echo "  PASS  Turnstile site key in build output"
else
  echo "  WARN  Turnstile site key not found in .next chunks"
fi

code=$(curl -s -o /dev/null -w '%{http_code}' -H 'Host: www.spartdata.com' http://127.0.0.1/dashboard/console/channel)
if [ "$code" = "302" ]; then
  echo "  PASS  dashboard unauth -> 302 login"
else
  echo "  WARN  dashboard returned HTTP $code (expected 302)"
fi

curl -s -H 'Host: www.spartdata.com' http://127.0.0.1/robots.txt | head -3 | grep -q 'User-Agent' && echo "  PASS  robots.txt from Studio" || echo "  WARN  robots.txt unexpected"

python3 "$APP/deploy/phase3-prelaunch-audit.py" | tail -6

echo "==> Done. Test: https://www.spartdata.com/register (Turnstile on register form)"
