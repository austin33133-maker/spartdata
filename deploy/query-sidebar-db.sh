#!/bin/bash
echo "=== admin users sidebar_modules ==="
sqlite3 /opt/spartdata-newapi/data/one-api.db "SELECT id, username, role, sidebar_modules FROM users WHERE role=100;"

echo "=== options SidebarModulesAdmin ==="
sqlite3 /opt/spartdata-newapi/data/one-api.db "SELECT key, value FROM options WHERE key LIKE '%Sidebar%' OR key LIKE '%sidebar%' OR key LIKE '%Gateway%' OR key LIKE '%gateway%';"

echo "=== search 网关管理 in JS utf8 ==="
python3 << 'PY'
d=open('/tmp/newapi.js','r',encoding='utf-8',errors='ignore').read()
for term in ['网关管理','管理网关','大模型接口网关','LLM API Gateway','gatewayAdminUrl','GatewayAdminUrl','GATEWAY_ADMIN']:
    print(term, d.find(term))
PY
