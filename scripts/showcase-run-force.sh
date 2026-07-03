#!/usr/bin/env bash
set -euo pipefail
APP="${1:-/opt/spartdata-web}"
LIMIT="${SHOWCASE_LIMIT:-0}"
IDS="${SHOWCASE_IDS:-}"
FORCE="${SHOWCASE_FORCE:-0}"
cd "$APP"
mkdir -p public/showcase
echo "== showcase: ensure image models on New API channel =="
python3 deploy/showcase-setup-image-models.py || true
sleep 2
echo "== showcase: generating assets (limit=${LIMIT:-all}, force=${FORCE}) =="
FORCE_FLAG=""
if [ "$FORCE" = "1" ]; then FORCE_FLAG="--force"; fi
if [ -n "$IDS" ]; then
  python3 deploy/generate-showcase-assets.py --json "$APP/data/showcase.json" --out "$APP/public/showcase" --limit "$LIMIT" --ids "$IDS" $FORCE_FLAG
else
  python3 deploy/generate-showcase-assets.py --json "$APP/data/showcase.json" --out "$APP/public/showcase" --limit "$LIMIT" $FORCE_FLAG
fi
echo "== showcase: asset count =="
ls -1 "$APP/public/showcase"/*.png 2>/dev/null | wc -l || true
python3 scripts/bootstrap-showcase-fallbacks.py || true
if [ -d "$APP/public/showcase" ] && [ -d "$APP/.next/standalone/public" ]; then
  mkdir -p "$APP/.next/standalone/public/showcase"
  cp -r "$APP/public/showcase/"* "$APP/.next/standalone/public/showcase/" 2>/dev/null || true
fi
