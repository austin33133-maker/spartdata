#!/usr/bin/env bash
# Enable GENERATE_DEFAULT_TOKEN on production New API so register creates a gateway token.
set -euo pipefail

COMPOSE_DIR="${COMPOSE_DIR:-/opt/spartdata-newapi}"
COMPOSE_FILE="${COMPOSE_DIR}/docker-compose.yml"

if [[ ! -f "$COMPOSE_FILE" ]]; then
  echo "Missing $COMPOSE_FILE"
  exit 1
fi

if grep -q 'GENERATE_DEFAULT_TOKEN' "$COMPOSE_FILE"; then
  sudo sed -i 's/GENERATE_DEFAULT_TOKEN:.*/GENERATE_DEFAULT_TOKEN: "true"/' "$COMPOSE_FILE"
else
  sudo sed -i '/CRITICAL_RATE_LIMIT_DURATION/a\      GENERATE_DEFAULT_TOKEN: "true"' "$COMPOSE_FILE"
fi

echo "==> Recreating new-api with GENERATE_DEFAULT_TOKEN=true"
cd "$COMPOSE_DIR"
ENV_FILE="${ENV_FILE:-$COMPOSE_DIR/.env.mysql}"
if [[ ! -f "$ENV_FILE" ]]; then
  echo "Missing env file: $ENV_FILE"
  exit 1
fi
sudo docker compose --env-file "$ENV_FILE" up -d new-api

echo "==> Done. New registrations will receive a default gateway token."
