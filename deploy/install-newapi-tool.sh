#!/usr/bin/env bash
# Deploy NewAPI-Tool (james-6-23/new_api_tools) alongside spartdata-newapi (A+B stack).
# Reads MySQL creds from /opt/spartdata-newapi/.env.mysql — zero changes to New API.
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/newapi-tools}"
MYSQL_ENV="${MYSQL_ENV:-/opt/spartdata-newapi/.env.mysql}"
NEWAPI_NETWORK="${NEWAPI_NETWORK:-spartdata-newapi_default}"
MYSQL_HOST="${MYSQL_HOST:-spartdata-mysql}"
FRONTEND_PORT="${FRONTEND_PORT:-1145}"
FRONTEND_BIND="${FRONTEND_BIND:-127.0.0.1}"
TIMEZONE="${TIMEZONE:-Asia/Tokyo}"

if [ ! -f "$MYSQL_ENV" ]; then
  echo "ERROR: missing $MYSQL_ENV"
  exit 1
fi

set -a
# shellcheck disable=SC1090
source "$MYSQL_ENV"
set +a

mkdir -p "$APP_DIR/data"
cd "$APP_DIR"

if [ ! -f docker-compose.yml ]; then
  curl -fsSL -o docker-compose.yml \
    https://raw.githubusercontent.com/james-6-23/new_api_tools/main/docker-compose.yml
fi

if [ ! -f .env ]; then
  API_KEY="$(openssl rand -hex 24)"
  JWT_SECRET="$(openssl rand -hex 32)"
  ADMIN_PASSWORD="$(openssl rand -base64 18 | tr -d '/+=' | head -c 20)"
  cat > .env <<EOF
FRONTEND_PORT=${FRONTEND_PORT}
FRONTEND_BIND=${FRONTEND_BIND}
TIMEZONE=${TIMEZONE}
NEWAPI_NETWORK=${NEWAPI_NETWORK}
NEWAPI_BASEURL=http://spartdata-newapi:3000
SQL_DSN=${MYSQL_USER}:${MYSQL_PASSWORD}@tcp(${MYSQL_HOST}:3306)/${MYSQL_DATABASE}?charset=utf8mb4&parseTime=True&loc=Local
LOG_SQL_DSN=
API_KEY=${API_KEY}
JWT_SECRET=${JWT_SECRET}
ADMIN_PASSWORD=${ADMIN_PASSWORD}
JWT_EXPIRE_HOURS=24
REDIS_PASSWORD=$(openssl rand -hex 12)
LOG_LEVEL=info
EOF
  chmod 600 .env
  cat > CREDENTIALS.txt <<CRED
NewAPI-Tool deployed $(date -u +"%Y-%m-%dT%H:%M:%SZ")
URL: https://www.spartdata.com/cockpit/
Studio: /admin (老板) · /founder (我的) — same cockpit
Admin login password: ${ADMIN_PASSWORD}
CRED
  chmod 600 CREDENTIALS.txt
  echo "==> Wrote $APP_DIR/CREDENTIALS.txt (admin password)"
else
  echo "==> Reusing existing $APP_DIR/.env"
fi

echo "==> Pulling image"
sudo docker compose --env-file .env pull

echo "==> Starting newapi-tools"
sudo docker compose --env-file .env up -d

echo "==> Waiting for health"
for i in $(seq 1 30); do
  if curl -sf "http://127.0.0.1:${FRONTEND_PORT}/api/health" >/dev/null 2>&1; then
    echo "OK health"
    break
  fi
  sleep 2
  if [ "$i" -eq 30 ]; then
    echo "WARN: health check timeout — check: sudo docker logs newapi-tools"
    exit 1
  fi
done

echo "==> Done. Tool on 127.0.0.1:${FRONTEND_PORT}"
sudo docker ps --filter name=newapi-tools --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
