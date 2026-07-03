#!/usr/bin/env bash
# Sync dashboard shell assets to nginx static root.
set -euo pipefail

SRC="/opt/spartdata-web/deploy/assets/brand"
DEST="/var/www/spart/assets/brand"

if [ ! -d "$SRC" ]; then
  echo "WARN: $SRC missing"
  exit 0
fi

sudo mkdir -p "$DEST"
sudo cp "$SRC/spart-dashboard-shell.js" "$DEST/spart-dashboard-shell.js"
[ -f "$SRC/spart-dashboard-shell.css" ] && sudo cp "$SRC/spart-dashboard-shell.css" "$DEST/spart-dashboard-shell.css"
sudo chown -R ubuntu:ubuntu "$DEST"
echo "OK: synced dashboard shell assets"
