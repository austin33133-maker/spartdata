#!/bin/bash
set -e
SRC="/opt/spartdata-web/deploy/assets/auth-gate.js"
DEST="/var/www/spart/assets/auth-gate.js"

if [ ! -f "$SRC" ]; then
  echo "WARN: $SRC not found; skip auth-gate patch"
  exit 0
fi

sudo cp "$SRC" "$DEST"
sudo cp "$SRC" "/var/www/spart/assets/assets/auth-gate.js" 2>/dev/null || true
echo "==> Deployed unified auth-gate.js"
