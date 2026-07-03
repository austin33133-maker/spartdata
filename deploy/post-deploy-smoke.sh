#!/usr/bin/env bash
# Post-deploy smoke tests — run on server after PM2 restart
set -euo pipefail

APP="${1:-/opt/spartdata-web}"
PORT="${2:-3002}"
ORIGIN="${3:-http://127.0.0.1:${PORT}}"

cd "$APP"
fail=0
pass() { echo "  PASS  $1"; }
fail_item() { echo "  FAIL  $1"; fail=$((fail + 1)); }

echo "==> Post-deploy smoke ($ORIGIN)"

BUILD_ID="$(cat .next/BUILD_ID 2>/dev/null || true)"
if [ -n "$BUILD_ID" ]; then
  pass "BUILD_ID=$BUILD_ID"
else
  fail_item "missing .next/BUILD_ID"
fi

PAGE_CHUNK="$(ls .next/static/chunks/app/page-*.js 2>/dev/null | head -1 || true)"
if [ -n "$PAGE_CHUNK" ]; then
  pass "homepage chunk $(basename "$PAGE_CHUNK")"
else
  fail_item "missing homepage client chunk"
fi

if [ -d .next/standalone ]; then
  if [ -f .next/standalone/server.js ]; then
    pass "standalone server.js"
  else
    fail_item "standalone output missing server.js"
  fi
  if [ -d .next/standalone/.next/static ]; then
    pass "standalone static assets copied"
  else
    fail_item "standalone .next/static not copied — run prepare-standalone step"
  fi
fi

HOME_CODE="$(curl -sf -o /tmp/spart-home.html -w '%{http_code}' --max-time 20 "$ORIGIN/" 2>/dev/null || echo 000)"
if [ "$HOME_CODE" = "200" ]; then
  pass "GET / → 200"
else
  fail_item "GET / → $HOME_CODE"
fi

if [ -f /tmp/spart-home.html ] && [ -n "$BUILD_ID" ]; then
  if grep -q "$BUILD_ID" /tmp/spart-home.html; then
    pass "HTML references current BUILD_ID"
  else
    fail_item "HTML BUILD_ID mismatch (stale RSC cache or partial deploy)"
  fi
fi

if [ -n "$PAGE_CHUNK" ]; then
  REL="${PAGE_CHUNK#.next/}"
  CHUNK_CODE="$(curl -sf -o /dev/null -w '%{http_code}' --max-time 15 "$ORIGIN/_next/$REL" 2>/dev/null || echo 000)"
  if [ "$CHUNK_CODE" = "200" ]; then
    pass "GET /_next/$REL → 200"
  else
    fail_item "GET /_next/$REL → $CHUNK_CODE (white-screen risk)"
  fi
  S_REL="s-assets/v2/_next/static/${REL#static/}"
  S_CODE="$(curl -sf -o /dev/null -w '%{http_code}' --max-time 15 -H "Host: www.spartdata.com" "http://127.0.0.1/$S_REL" 2>/dev/null || echo 000)"
  if [ "$S_CODE" = "200" ]; then
    pass "GET /$S_REL (nginx static) → 200"
  else
    fail_item "GET /$S_REL (nginx static) → $S_CODE (white-screen risk)"
  fi
fi

if [ -f "$APP/deploy/verify-s-assets.py" ]; then
  echo "==> Verify all homepage s-assets chunks"
  if python3 "$APP/deploy/verify-s-assets.py" --app "$APP" --origin "$ORIGIN" --host www.spartdata.com; then
    pass "verify-s-assets.py"
  else
    fail_item "verify-s-assets.py — chunk/HTML mismatch"
  fi
fi

HEALTH="$(curl -sf --max-time 15 "$ORIGIN/api/health" 2>/dev/null || echo '{}')"
if echo "$HEALTH" | grep -q '"ok":true'; then
  pass "/api/health ok"
else
  fail_item "/api/health not ok ($HEALTH)"
fi

LOGIN_CODE="$(curl -sf -o /dev/null -w '%{http_code}' --max-time 15 -X POST "$ORIGIN/api/studio/auth/login" -H 'Content-Type: application/json' -d '{}' 2>/dev/null || echo 000)"
if [ "$LOGIN_CODE" = "500" ]; then
  fail_item "POST /api/studio/auth/login → 500 (catalog/auth regression)"
elif [ "$LOGIN_CODE" != "000" ]; then
  pass "POST /api/studio/auth/login → $LOGIN_CODE (not 500)"
else
  fail_item "POST /api/studio/auth/login unreachable"
fi

for path in /privacy /terms /about /pricing /tokushoho /api/studio/auth/turnstile-config; do
  code="$(curl -sf -o /dev/null -w '%{http_code}' --max-time 15 "$ORIGIN$path" 2>/dev/null || echo 000)"
  if [ "$code" = "200" ] || [ "$code" = "405" ]; then
    pass "GET $path → $code"
  else
    fail_item "GET $path → $code"
  fi
done

if ! grep -q 'seedCheckpointModels' "$APP/lib/catalog-seed.ts" 2>/dev/null; then
  fail_item "lib/catalog-seed.ts missing seedCheckpointModels"
else
  pass "catalog-seed.ts valid"
fi

echo ""
if [ "$fail" -eq 0 ]; then
  echo "==> Smoke OK"
  exit 0
fi
echo "==> Smoke FAILED: $fail issue(s)"
exit 1
