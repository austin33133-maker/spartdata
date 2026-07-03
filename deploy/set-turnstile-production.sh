#!/usr/bin/env bash
set -euo pipefail
ENV=/opt/spartdata-web/.env.local
touch "$ENV"
upsert() {
  local key="$1" val="$2"
  if grep -q "^${key}=" "$ENV" 2>/dev/null; then
    sed -i "s|^${key}=.*|${key}=${val}|" "$ENV"
  else
    echo "${key}=${val}" >> "$ENV"
  fi
}
upsert NEXT_PUBLIC_TURNSTILE_SITE_KEY "0x4AAAAAAADqvHj1mov6A6SIT"
upsert TURNSTILE_SECRET_KEY "0x4AAAAAAADqvHpC9C0O9EvMA-NUZS_eoipQ"
upsert REGISTRATION_STRICT "1"
echo "==> Turnstile env (masked)"
grep -E '^(NEXT_PUBLIC_TURNSTILE|TURNSTILE_SECRET|REGISTRATION_STRICT)=' "$ENV" | sed 's/=.*/=***/'
cd /opt/spartdata-web
pm2 restart spartdata-web --update-env
sleep 2
python3 deploy/phase3-prelaunch-audit.py | tail -12
