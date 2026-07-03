#!/usr/bin/env bash
# Sync NewAPI-Tool ADMIN_PASSWORD into spartdata-web (readable by PM2 user).
set -euo pipefail
WEB="${WEB_ROOT:-/opt/spartdata-web}"
TOOL_ENV="${TOOL_ENV:-/opt/newapi-tools/.env}"
DEST="$WEB/.env.cockpit"

if [ ! -f "$TOOL_ENV" ]; then
  echo "WARN: missing $TOOL_ENV — cockpit auto-login disabled"
  exit 0
fi

sudo grep '^ADMIN_PASSWORD=' "$TOOL_ENV" | sudo tee "$DEST" >/dev/null
sudo chown ubuntu:ubuntu "$DEST"
sudo chmod 600 "$DEST"
echo "OK: synced cockpit secret → $DEST"
