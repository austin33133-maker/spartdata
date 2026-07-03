#!/usr/bin/env bash
# Purge Cloudflare HTML cache after deploy so users get fresh BUILD_ID + chunk refs.
# Set in /opt/spartdata-web/.env.local (never commit):
#   CLOUDFLARE_ZONE_ID=...
#   CLOUDFLARE_API_TOKEN=...   # Zone.Cache Purge permission
set -euo pipefail

APP="${1:-/opt/spartdata-web}"
ENV_FILE="$APP/.env.local"

if [ ! -f "$ENV_FILE" ]; then
  echo "==> Cloudflare purge skipped (no .env.local)"
  exit 0
fi

# shellcheck disable=SC1090
set -a
source "$ENV_FILE" 2>/dev/null || true
set +a

ZONE_ID="${CLOUDFLARE_ZONE_ID:-}"
API_TOKEN="${CLOUDFLARE_API_TOKEN:-}"

if [ -z "$ZONE_ID" ] || [ -z "$API_TOKEN" ]; then
  echo "==> Cloudflare purge skipped (set CLOUDFLARE_ZONE_ID + CLOUDFLARE_API_TOKEN in .env.local)"
  exit 0
fi

HOSTS=(www.spartdata.com spartdata.com www.spartdata.ai spartdata.ai)
PATHS=(/ /login /register)
FILES=()
for host in "${HOSTS[@]}"; do
  for path in "${PATHS[@]}"; do
    FILES+=("https://${host}${path}")
  done
done

PAYLOAD="$(python3 - <<'PY'
import json, os
hosts = ["www.spartdata.com", "spartdata.com", "www.spartdata.ai", "spartdata.ai"]
paths = ["/", "/login", "/register"]
files = [f"https://{h}{p}" for h in hosts for p in paths]
print(json.dumps({"files": files}))
PY
)"

echo "==> Cloudflare purge HTML URLs (/, /login, /register × 4 hosts)"
HTTP="$(curl -sS -o /tmp/cf-purge.json -w '%{http_code}' \
  -X POST "https://api.cloudflare.com/client/v4/zones/${ZONE_ID}/purge_cache" \
  -H "Authorization: Bearer ${API_TOKEN}" \
  -H "Content-Type: application/json" \
  --data "$PAYLOAD")"

if [ "$HTTP" = "200" ] && grep -q '"success":true' /tmp/cf-purge.json 2>/dev/null; then
  echo "==> Cloudflare purge OK"
  exit 0
fi

echo "==> Cloudflare purge failed HTTP=$HTTP" >&2
cat /tmp/cf-purge.json >&2 || true
exit 1
