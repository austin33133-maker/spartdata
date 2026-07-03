#!/usr/bin/env bash
set -euo pipefail
APP=/opt/spartdata-web
cd "$APP"

echo "==> Rebuild for fresh BUILD_ID / chunk hashes"
rm -rf .next/cache
npm run build

bash deploy/fix-standalone-static.sh "$APP"
pm2 restart spartdata-web --update-env
sleep 3

BUILD_ID="$(cat .next/BUILD_ID)"
PAGE="$(basename .next/static/chunks/app/page-*.js)"
echo "BUILD_ID=$BUILD_ID PAGE=$PAGE"

code_origin="$(curl -s -o /dev/null -w '%{http_code}' -H 'Host: www.spartdata.com' "http://127.0.0.1/_next/static/chunks/app/$PAGE")"
code_cf="$(curl -s -o /dev/null -w '%{http_code}' "https://www.spartdata.com/_next/static/chunks/app/$PAGE")"
echo "origin=$code_origin cf=$code_cf"

code_login="$(curl -s -o /dev/null -w '%{http_code}' 'https://www.spartdata.com/login')"
echo "login_page=$code_login"

python3 /tmp/test-login-fix.py || true
