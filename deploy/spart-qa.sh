#!/usr/bin/env bash
# Spart QA — run locally or on server after deploy
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "== Spart Engineering QA =="

fail=0
pass() { echo "  PASS  $1"; }
fail_item() { echo "  FAIL  $1"; fail=$((fail+1)); }

if npm run build >/tmp/spart-build.log 2>&1; then
  pass "npm run build"
else
  fail_item "npm run build (see /tmp/spart-build.log)"
  tail -20 /tmp/spart-build.log || true
fi

if rg -q 'brand-600|brand-700|brand-50|purple-600|text-fuchsia|from-violet' app components lib 2>/dev/null; then
  fail_item "legacy accent classes in app/components/lib"
  rg 'brand-600|brand-700|brand-50|purple-600|text-fuchsia|from-violet' app components lib 2>/dev/null || true
else
  pass "no legacy accent classes in app/components/lib"
fi

HEALTH="$(curl -sf --max-time 15 https://www.spartdata.com/api/health 2>/dev/null || echo '{}')"
if echo "$HEALTH" | grep -q '"ok":true'; then
  pass "production /api/health ok"
else
  fail_item "production /api/health not ok"
fi

if echo "$HEALTH" | grep -q '"newapi_db_backend":"mysql"'; then
  pass "health reports mysql backend"
else
  fail_item "health backend is not mysql ($HEALTH)"
fi

echo ""
echo "== Summary: $fail failure(s) =="
exit "$fail"
