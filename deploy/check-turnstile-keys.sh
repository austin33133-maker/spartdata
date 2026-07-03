#!/usr/bin/env bash
set -euo pipefail
ENV=/opt/spartdata-web/.env.local
grep -E '^(NEXT_PUBLIC_TURNSTILE_SITE_KEY|TURNSTILE_SECRET_KEY)=' "$ENV" | while IFS= read -r line; do
  k="${line%%=*}"
  v="${line#*=}"
  echo "$k len=${#v} val=$v"
done
grep -ho '0x4AAAAAAA[A-Za-z0-9_-]*' /opt/spartdata-web/.next/static/chunks/9713-*.js 2>/dev/null | head -1 || true
