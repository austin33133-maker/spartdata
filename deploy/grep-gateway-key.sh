#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi.js','r',encoding='utf-8',errors='ignore').read()
import re
for pat in [r'key:"gateway"', r"key:'gateway'", r'itemKey:"gateway"', r'to:"/gateway', r'gatewayAdmin', r'GatewayAdmin', r'gatewayUrl', r'gateway_url', r'openInNewTab', r'isExternal:!0']:
    ms = list(re.finditer(pat, d))
    print(pat, len(ms))
    for m in ms[:5]:
        print(' ', d[max(0,m.start()-100):m.start()+200])
        print('  ---')
PY
