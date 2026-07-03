#!/usr/bin/env bash
# Generate showcase images on the production host (run after deploy).
set -euo pipefail

APP="${1:-/opt/spartdata-web}"
LIMIT="${SHOWCASE_LIMIT:-0}"
IDS="${SHOWCASE_IDS:-}"

cd "$APP"
mkdir -p public/showcase

echo "== showcase: ensure image models on New API channel =="
python3 deploy/showcase-setup-image-models.py || true
sleep 2

echo "== showcase: generating missing assets (limit=${LIMIT:-all}) =="
if [ -n "$IDS" ]; then
  python3 deploy/generate-showcase-assets.py --json "$APP/data/showcase.json" --out "$APP/public/showcase" --limit "$LIMIT" --ids "$IDS"
else
  python3 deploy/generate-showcase-assets.py --json "$APP/data/showcase.json" --out "$APP/public/showcase" --limit "$LIMIT"
fi

echo "== showcase: asset count =="
ls -1 "$APP/public/showcase"/*.{png,webp} 2>/dev/null | wc -l || true

echo "== showcase: bootstrap missing from fallback URLs =="
python3 scripts/bootstrap-showcase-fallbacks.py || true
