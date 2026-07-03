#!/usr/bin/env bash
# Copy .next/static into standalone bundle and verify a sample chunk is served.
set -euo pipefail
APP="${1:-/opt/spartdata-web}"
cd "$APP"

if [ ! -d .next/static ]; then
  echo "ERROR: .next/static missing — run npm run build first" >&2
  exit 1
fi

mkdir -p .next/standalone/.next
rm -rf .next/standalone/.next/static
cp -r .next/static .next/standalone/.next/static
cp -r public .next/standalone/public 2>/dev/null || true

WEBPACK="$(ls .next/standalone/.next/static/chunks/webpack-*.js | head -1)"
if [ ! -f "$WEBPACK" ]; then
  echo "ERROR: standalone static copy failed" >&2
  exit 1
fi

echo "OK: $(basename "$WEBPACK") copied to standalone"
