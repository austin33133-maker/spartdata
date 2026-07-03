#!/usr/bin/env bash
set -euo pipefail

echo "=== sync-cockpit-secret ==="
bash "$(dirname "$0")/sync-cockpit-secret.sh" || true

echo "=== files ==="
ls -la /opt/spartdata-web/.env.cockpit 2>&1 || true
ls -la /opt/newapi-tools/.env 2>&1 || true

echo "=== tool health ==="
curl -s -o /dev/null -w "tool_root:%{http_code}\n" http://127.0.0.1:1145/ || true

echo "=== tool login ==="
if [ -f /opt/spartdata-web/.env.cockpit ]; then
  PW="$(grep '^ADMIN_PASSWORD=' /opt/spartdata-web/.env.cockpit | cut -d= -f2-)"
  HTTP="$(curl -s -o /tmp/cockpit-login.json -w '%{http_code}' -X POST http://127.0.0.1:1145/api/auth/login \
    -H 'Content-Type: application/json' \
    -d "{\"password\":\"${PW}\"}")"
  echo "tool_login_http:${HTTP}"
  python3 - <<'PY'
import json
try:
    d = json.load(open("/tmp/cockpit-login.json"))
    print("tool_success:", d.get("success"))
    print("tool_has_token:", bool(d.get("token")))
    if not d.get("success"):
        print("tool_error:", d.get("error") or d.get("message") or d)
except Exception as e:
    print("tool_parse_error:", e)
PY
else
  echo "MISSING .env.cockpit"
fi

echo "=== cockpit-login without cookie ==="
curl -s -o /dev/null -w "cockpit_login_no_cookie:%{http_code}\n" \
  -X POST http://127.0.0.1:3002/api/studio/admin/cockpit-login \
  -H "Host: www.spartdata.com" || true

echo "=== nginx cockpit include ==="
grep -c cockpit /etc/nginx/sites-enabled/spart 2>/dev/null || echo "0"
test -f /etc/nginx/snippets/spart-cockpit-proxy.conf && echo "snippet:ok" || echo "snippet:missing"

echo "=== admin users ==="
if [ -f /opt/spartdata-newapi/.env.mysql ]; then
  set -a
  # shellcheck disable=SC1091
  source /opt/spartdata-newapi/.env.mysql
  set +a
  sudo docker exec new-api-mysql mysql -uroot -p"${MYSQL_ROOT_PASSWORD}" "${MYSQL_DATABASE:-spartdata_newapi}" \
    -e "SELECT id,username,email,role,status FROM users WHERE role=100 OR email LIKE '%outlook%' OR username LIKE 'max-%';" 2>/dev/null || echo "mysql failed"
fi
