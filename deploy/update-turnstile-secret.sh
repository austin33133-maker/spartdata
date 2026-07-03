#!/usr/bin/env bash
set -euo pipefail
ENV=/opt/spartdata-web/.env.production
SITE="0x4AAAAAADqtznbm7u2sUrA9"
SECRET="0x4AAAAAADqtzmy9ItI7PjJdSox50CnmR90"
upsert() {
  local key="$1" val="$2"
  if grep -q "^${key}=" "$ENV" 2>/dev/null; then
    sed -i "s|^${key}=.*|${key}=${val}|" "$ENV"
  else
    echo "${key}=${val}" >> "$ENV"
  fi
}
upsert NEXT_PUBLIC_TURNSTILE_SITE_KEY "$SITE"
upsert NEXT_PUBLIC_TURNSTILE_SITE_KEY_WWW "$SITE"
upsert NEXT_PUBLIC_TURNSTILE_SITE_KEY_APEX "$SITE"
upsert TURNSTILE_SITE_KEY "$SITE"
upsert TURNSTILE_SITE_KEY_WWW "$SITE"
upsert TURNSTILE_SITE_KEY_APEX "$SITE"
upsert TURNSTILE_SECRET_KEY "$SECRET"
upsert TURNSTILE_SECRET_KEY_WWW "$SECRET"
upsert TURNSTILE_SECRET_KEY_APEX "$SECRET"
# Keep .env.local in sync for local dev
LOCAL=/opt/spartdata-web/.env.local
for key in NEXT_PUBLIC_TURNSTILE_SITE_KEY NEXT_PUBLIC_TURNSTILE_SITE_KEY_WWW NEXT_PUBLIC_TURNSTILE_SITE_KEY_APEX \
  TURNSTILE_SITE_KEY TURNSTILE_SITE_KEY_WWW TURNSTILE_SITE_KEY_APEX \
  TURNSTILE_SECRET_KEY TURNSTILE_SECRET_KEY_WWW TURNSTILE_SECRET_KEY_APEX; do
  val=$(grep "^${key}=" "$ENV" | cut -d= -f2-)
  if [ -n "$val" ]; then
    if grep -q "^${key}=" "$LOCAL" 2>/dev/null; then
      sed -i "s|^${key}=.*|${key}=${val}|" "$LOCAL"
    else
      echo "${key}=${val}" >> "$LOCAL"
    fi
  fi
done
pm2 restart spartdata-web --update-env
echo "==> Updated Turnstile keys (masked)"
grep -E 'TURNSTILE|NEXT_PUBLIC_TURNSTILE' "$ENV" | sed 's/=.*/=***/'
