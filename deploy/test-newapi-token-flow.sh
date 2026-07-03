#!/usr/bin/env bash
set -e
J=/tmp/spart-cj.txt
rm -f "$J"
U="apitest$(date +%s)"
PASS='TestPass123!'

echo "==> register $U"
curl -s -c "$J" -b "$J" -X POST http://127.0.0.1:3000/api/user/register \
  -H 'Content-Type: application/json' \
  -d "{\"username\":\"$U\",\"password\":\"$PASS\",\"password2\":\"$PASS\",\"email\":\"$U@test.com\"}"
echo

echo "==> login"
LOGIN=$(curl -s -c "$J" -b "$J" -X POST http://127.0.0.1:3000/api/user/login \
  -H 'Content-Type: application/json' \
  -d "{\"username\":\"$U\",\"password\":\"$PASS\"}")
echo "$LOGIN"
USER_ID=$(python3 -c "import json,sys; print(json.loads(sys.argv[1]).get('data',{}).get('id',''))" "$LOGIN" 2>/dev/null || echo "")
echo "user_id=$USER_ID"

echo "==> self (cookie only)"
curl -s -b "$J" http://127.0.0.1:3000/api/user/self
echo

echo "==> token (cookie only)"
curl -s -b "$J" http://127.0.0.1:3000/api/user/token
echo

echo "==> token (cookie + New-Api-User)"
curl -s -b "$J" -H "New-Api-User: $USER_ID" http://127.0.0.1:3000/api/user/token
echo

echo "==> list tokens"
curl -s -b "$J" -H "New-Api-User: $USER_ID" 'http://127.0.0.1:3000/api/token/?p=0&size=5'
echo
