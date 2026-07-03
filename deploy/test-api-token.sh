#!/usr/bin/env bash
set -e
USER=studio111
PASS="${1:-}"
if [ -z "$PASS" ]; then
  echo "Usage: test-api-token.sh <password>"
  exit 1
fi

COOKIE_JAR=/tmp/spart-test-cookies.txt
rm -f "$COOKIE_JAR"

echo "==> login"
LOGIN=$(curl -s -c "$COOKIE_JAR" -b "$COOKIE_JAR" \
  -H 'Host: www.spartdata.com' \
  -H 'Content-Type: application/json' \
  -X POST http://127.0.0.1/api/studio/auth/login \
  -d "{\"username\":\"$USER\",\"password\":\"$PASS\"}")
echo "$LOGIN" | head -c 400
echo

echo "==> self"
curl -s -b "$COOKIE_JAR" -H 'Host: www.spartdata.com' http://127.0.0.1/api/user/self | head -c 400
echo

echo "==> token"
TOKEN=$(curl -s -b "$COOKIE_JAR" -H 'Host: www.spartdata.com' http://127.0.0.1/api/user/token)
echo "$TOKEN" | head -c 400
echo

echo "==> token list"
curl -s -b "$COOKIE_JAR" -H 'Host: www.spartdata.com' 'http://127.0.0.1/api/token/?p=0&size=10' | head -c 500
echo
