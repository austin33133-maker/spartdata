#!/bin/bash
# Phase 2: SQLite -> MySQL, restart New API stack, verify health.
set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
APP=/opt/spartdata-newapi
COMPOSE="$APP/docker-compose.yml"
ENV_FILE="$APP/.env.mysql"
SQLITE="$APP/data/one-api.db"
BACKUP="$APP/data/one-api.db.pre-mysql-$(date +%Y%m%d-%H%M%S)"

if [ -f "$ENV_FILE" ] && grep -q "PHASE2_MYSQL_DONE=1" "$ENV_FILE" 2>/dev/null; then
  echo "==> Phase 2 MySQL migration already marked done"
  exit 0
fi

gen_pass() {
  openssl rand -base64 24 | tr -d '/+=' | head -c 24
}

echo "==> Backup SQLite"
sudo cp "$SQLITE" "$BACKUP"
echo "    $BACKUP"

if [ ! -f "$ENV_FILE" ]; then
  ROOT_PASS=$(gen_pass)
  API_PASS=$(gen_pass)
  SESSION=$(grep SESSION_SECRET "$APP/.env" 2>/dev/null | cut -d= -f2- || gen_pass)
  cat > "$ENV_FILE" << EOF
MYSQL_ROOT_PASSWORD=$ROOT_PASS
MYSQL_PASSWORD=$API_PASS
MYSQL_USER=spartapi
MYSQL_DATABASE=spartdata_newapi
SESSION_SECRET=$SESSION
GLOBAL_WEB_RATE_LIMIT=2000
GLOBAL_WEB_RATE_LIMIT_DURATION=180
GLOBAL_API_RATE_LIMIT=2000
GLOBAL_API_RATE_LIMIT_DURATION=180
CRITICAL_RATE_LIMIT=200
CRITICAL_RATE_LIMIT_DURATION=600
EOF
  chmod 600 "$ENV_FILE"
  echo "==> Created $ENV_FILE"
fi

set -a
# shellcheck disable=SC1090
source "$ENV_FILE"
set +a

echo "==> Install compose file"
sudo cp "$SCRIPT_DIR/phase2/docker-compose.yml" "$COMPOSE"

echo "==> Start MySQL"
sudo docker compose -f "$COMPOSE" --env-file "$ENV_FILE" up -d mysql
echo "    waiting for mysql healthy..."
for i in $(seq 1 60); do
  if sudo docker compose -f "$COMPOSE" ps mysql 2>/dev/null | grep -q "(healthy)"; then
    break
  fi
  sleep 2
done

echo "==> Bootstrap New API schema on MySQL"
sudo docker stop spartdata-newapi 2>/dev/null || true
sudo docker rm spartdata-newapi 2>/dev/null || true
sudo docker compose -f "$COMPOSE" --env-file "$ENV_FILE" up -d new-api
sleep 10

echo "==> Stop New API for data import"
sudo docker compose -f "$COMPOSE" --env-file "$ENV_FILE" stop new-api

echo "==> Copy SQLite data into MySQL"
export SQLITE_PATH="$SQLITE"
export MYSQL_HOST=127.0.0.1
export MYSQL_PORT=3307
export MYSQL_USER
export MYSQL_PASSWORD
export MYSQL_DATABASE
python3 -m pip install -q pymysql 2>/dev/null || true
python3 "$SCRIPT_DIR/phase2-migrate-sqlite-to-mysql.py"

echo "==> Start New API stack"
sudo docker compose -f "$COMPOSE" --env-file "$ENV_FILE" up -d new-api
sleep 8

echo "==> Verify"
curl -sf http://127.0.0.1:3000/api/status | head -c 200 || echo "status pending"
echo
USERS=$(sudo docker exec spartdata-mysql mysql -u"$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE" -N -e "SELECT COUNT(*) FROM users;" 2>/dev/null || echo "?")
echo "    mysql users: $USERS"

grep -q PHASE2_MYSQL_DONE=1 "$ENV_FILE" 2>/dev/null || echo "PHASE2_MYSQL_DONE=1" >> "$ENV_FILE"

echo "==> Write Studio env snippet"
STUDIO_ENV=/opt/spartdata-web/.env.local
touch "$STUDIO_ENV"
grep -q NEWAPI_DB_BACKEND "$STUDIO_ENV" 2>/dev/null || {
  cat >> "$STUDIO_ENV" << EOF

# Phase 2 — MySQL backend
NEWAPI_DB_BACKEND=mysql
NEWAPI_MYSQL_HOST=127.0.0.1
NEWAPI_MYSQL_PORT=3307
NEWAPI_MYSQL_USER=$MYSQL_USER
NEWAPI_MYSQL_PASSWORD=$MYSQL_PASSWORD
NEWAPI_MYSQL_DATABASE=$MYSQL_DATABASE
EOF
}

echo "==> Phase 2 MySQL migration complete"
echo "    Credentials: $ENV_FILE"
echo "    Next: pm2 restart spartdata-web --update-env"
