#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi.js','r',encoding='utf-8',errors='ignore').read()
terms = [
    'SidebarModulesAdmin','sidebarModulesAdmin','sidebar_modules',
    'gatewayAdmin','GatewayAdmin','gateway_admin','/gateway/admin',
    '网关管理','管理网关','gatewayManage','llm-gateway','llm_gateway',
    'api_gateway','ApiGateway','GATEWAY_URL','gatewayUrl','gateway_url',
    'openGateway','OpenGateway'
]
for t in terms:
    idx = d.find(t)
    if idx >= 0:
        print('FOUND', t, 'at', idx)
        print(d[max(0,idx-120):idx+280])
        print('---')
PY

curl -s http://127.0.0.1:3000/api/status | python3 -c "import sys,json; d=json.load(sys.stdin)['data']; print('api_info', d.get('api_info')); print('SidebarModulesAdmin', repr(d.get('SidebarModulesAdmin'))); print('HeaderNavModules', repr(d.get('HeaderNavModules')))"
