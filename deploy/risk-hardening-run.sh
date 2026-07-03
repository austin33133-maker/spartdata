#!/bin/bash
# One-shot risk hardening — nginx, Redis, MySQL options, env, monitor cron.
set -euo pipefail
APP="${1:-/opt/spartdata-web}"

run() {
  sed -i 's/\r$//' "$APP/deploy/$1" 2>/dev/null || true
  bash "$APP/deploy/$1" "$APP"
}

echo "========== Risk hardening (all layers) =========="

echo "==> [1/8] Redis client for rate limiting"
python3 -m pip install -q redis 2>/dev/null || true

echo "==> [2/8] Studio + /v1 nginx rate limits"
run migrate-risk-nginx.sh

echo "==> [3/8] New API signup quota (MySQL)"
run harden-newapi-options-mysql.sh

echo "==> [4/8] Production security env"
ENV="$APP/.env.local"
touch "$ENV"
python3 << PY
from pathlib import Path
p = Path("$ENV")
lines = p.read_text(encoding="utf-8").splitlines() if p.exists() else []
defaults = {
    "REGISTRATION_STRICT": "1",
    "REGISTRATION_DISABLED": "0",
    "REDIS_URL": "redis://127.0.0.1:6379/2",
    "REGISTER_LIMIT_IP_HOUR": "5",
    "REGISTER_LIMIT_SUBNET_HOUR": "15",
    "V1_LIMIT_KEY_MINUTE": "120",
    "V1_LIMIT_IP_MINUTE": "60",
    "REGISTER_SPIKE_THRESHOLD": "15",
}
seen = set()
out = []
for line in lines:
    k = line.split("=", 1)[0].strip() if "=" in line and not line.strip().startswith("#") else None
    if k in defaults:
        out.append(f"{k}={defaults[k]}")
        seen.add(k)
    else:
        out.append(line)
for k, v in defaults.items():
    if k not in seen:
        out.append(f"{k}={v}")
p.write_text("\n".join(out).rstrip() + "\n", encoding="utf-8")
print("==> Security env applied to .env.local")
PY

run phase3-sync-mysql-env.sh 2>/dev/null || bash "$APP/deploy/phase3-sync-mysql-env.sh" 2>/dev/null || true

echo "==> [5/8] Registration monitor cron (every 15 min)"
CRON="*/15 * * * * root $APP/deploy/monitor-registration-spike.sh >> /var/log/spart-registration-monitor.log 2>&1"
grep -q spart-registration-monitor /etc/crontab 2>/dev/null || echo "$CRON" | sudo tee -a /etc/crontab >/dev/null

echo "==> [6/8] Turnstile check"
bash "$APP/deploy/phase3-turnstile-check.sh" || true

echo "==> [7/8] Build & restart Studio"
cd "$APP"
npm run build
pm2 restart spartdata-web --update-env
pm2 save

echo "==> [8/8] Verify"
sleep 3
curl -sf -H 'Host: www.spartdata.com' http://127.0.0.1:3002/api/health | head -c 300 || true
echo
python3 "$APP/deploy/phase3-prelaunch-audit.py" || true

echo
echo "========== Manual (Cloudflare dashboard) =========="
echo "  1. Turnstile keys -> .env.local (required for registration when REGISTRATION_STRICT=1)"
echo "  2. WAF managed rules ON"
echo "  3. Bot Fight Mode ON"
echo "  4. Rate limit rule: */api/studio/auth/register* challenge/block"
echo
echo "Emergency: set REGISTRATION_DISABLED=1 in .env.local && pm2 restart spartdata-web --update-env"
echo "Risk hardening complete."
