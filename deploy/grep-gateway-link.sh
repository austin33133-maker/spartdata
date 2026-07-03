#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
# search sidebar bottom admin external links component
for pat in ['大模型接口网关', 'LLM API Gateway', 'gatewayLink', 'GatewayLink', 'gateway_link', 'GATEWAY_LINK', 'gatewayManagement', 'GatewayManagement']:
    idx = 0
    while True:
        i = d.find(pat, idx)
        if i < 0: break
        chunk = d[max(0,i-250):i+450]
        if 'href' in chunk or 'open' in chunk or 'url' in chunk or 'Link' in chunk or 'sidebar' in chunk.lower() or 'Nav' in chunk:
            print('===', pat, 'at', i, '===')
            print(chunk)
        idx = i + len(pat)

# search for footer admin nav
for term in ['footerAdmin', 'adminLinks', 'AdminLinks', 'adminNav', 'AdminNav', 'apiInfoLinks', 'statusLinks']:
    i = d.find(term)
    print(term, i)
PY
