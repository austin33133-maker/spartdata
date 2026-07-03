#!/bin/bash
set -e
JS=/tmp/newapi.js
curl -s http://127.0.0.1:3000/assets/index-4Flal_qk.js -o "$JS"

echo "=== 网关管理 in JS ==="
python3 << 'PY'
import re
d = open('/tmp/newapi.js', 'r', encoding='utf-8', errors='ignore').read()
for term in ['网关管理', 'GatewayManagement', 'gateway_management', 'GatewayUrl', 'gateway_url', 'GATEWAY']:
    idx = d.find(term)
    print(term, 'found at', idx)
    if idx >= 0:
        print(d[max(0,idx-150):idx+300])
        print('---')
PY

echo "=== options with gateway/url ==="
sqlite3 /opt/spartdata-newapi/data/one-api.db "SELECT key, substr(value,1,200) FROM options WHERE lower(key) LIKE '%gateway%' OR key LIKE '%Url%' OR key LIKE '%URL%';"

echo "=== all option keys ==="
sqlite3 /opt/spartdata-newapi/data/one-api.db "SELECT key FROM options ORDER BY key;"

echo "=== test common gateway admin URLs ==="
for u in \
  "http://127.0.0.1:8788" \
  "http://127.0.0.1:3001" \
  "https://www.spartdata.com/gateway" \
  "https://www.spartdata.com/admin.html" \
  "https://www.spartdata.com/api-console.html"; do
  code=$(curl -s -o /dev/null -w "%{http_code}" "$u" 2>/dev/null || echo err)
  echo "$code $u"
done
