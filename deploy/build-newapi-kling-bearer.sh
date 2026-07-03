#!/bin/bash
# Patch New API so api-key-kling-* tokens pass through as Bearer (Beijing API).
set -euo pipefail

IMAGE="${NEWAPI_IMAGE:-spartdata-newapi:kling-bearer}"
WORKDIR="${NEWAPI_BUILD_DIR:-/tmp/new-api-kling-patch}"
COMPOSE_DIR="${COMPOSE_DIR:-/opt/spartdata-newapi}"
ADAPTOR="relay/channel/task/kling/adaptor.go"

echo "==> Build dir: $WORKDIR"
rm -rf "$WORKDIR"
git clone --depth 1 https://github.com/QuantumNous/new-api.git "$WORKDIR"
cd "$WORKDIR"

if ! grep -q 'api-key-kling-' "$ADAPTOR"; then
  sed -i 's/return strings.HasPrefix(apiKey, "sk-")/return strings.HasPrefix(apiKey, "sk-") || strings.HasPrefix(apiKey, "api-key-kling-")/' "$ADAPTOR"
  echo "==> Patched isNewAPIRelay for api-key-kling bearer tokens"
else
  echo "==> Patch already present in upstream"
fi

echo "==> Building Docker image: $IMAGE"
sudo docker build -t "$IMAGE" .

if [ -f "$COMPOSE_DIR/docker-compose.yml" ]; then
  cp "$COMPOSE_DIR/docker-compose.yml" "$COMPOSE_DIR/docker-compose.yml.bak-kling-$(date +%Y%m%d-%H%M%S)"
  sed -i "s|image:.*new-api.*|image: $IMAGE|" "$COMPOSE_DIR/docker-compose.yml"
  echo "==> Updated compose image -> $IMAGE"
  cd "$COMPOSE_DIR"
  sudo docker compose --env-file .env.mysql up -d new-api
else
  sudo docker stop spartdata-newapi 2>/dev/null || true
  sudo docker rm spartdata-newapi 2>/dev/null || true
  echo "WARN: $COMPOSE_DIR/docker-compose.yml not found; image built only"
fi

echo "==> Done. Verify: curl -s http://127.0.0.1:3000/api/status"
