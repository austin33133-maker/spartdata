#!/usr/bin/env bash
set -euo pipefail
echo "=== Docker ==="
sudo docker ps --format '{{.Names}} {{.Status}}' | grep -E 'new-api|spartdata-newapi' || true
echo "=== New API health ==="
curl -s http://127.0.0.1:3000/api/status | python3 -c "import sys,json; d=json.load(sys.stdin); print('server_address:', d.get('data',{}).get('server_address')); print('system_name:', d.get('data',{}).get('system_name'))"
echo "=== Dashboard unauth ==="
curl -sI -H 'Host: www.spartdata.com' http://127.0.0.1/dashboard/console/channel | head -3
echo "=== Dashboard gate ==="
curl -sI http://127.0.0.1:3002/api/studio/auth/dashboard-gate -H 'Host: www.spartdata.com' | head -3
echo "=== Admin users (mysql) ==="
if [ -f /opt/spartdata-newapi/.env.mysql ]; then
  set -a
  # shellcheck disable=SC1091
  source /opt/spartdata-newapi/.env.mysql
  set +a
  sudo docker exec new-api-mysql mysql -uroot -p"${MYSQL_ROOT_PASSWORD}" "${MYSQL_DATABASE:-spartdata_newapi}" -e "SELECT id,username,role,status FROM users WHERE role=100 OR username IN ('max-1688','spartdata-boss');" 2>/dev/null || echo "mysql query failed"
fi
