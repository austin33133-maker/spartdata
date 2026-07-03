#!/bin/bash
python3 << 'PY'
import re
d=open('/tmp/newapi.js','r',encoding='utf-8',errors='ignore').read()
# Admin section patterns
patterns = [
    r'网关[^"\']{0,30}',
    r'Gateway[^"\']{0,40}',
    r'isExternal[^}]{0,300}',
    r'externalLink[^}]{0,300}',
    r'ADMIN[^"\']{0,200}',
    r'gateway[^"\']{0,60}',
]
for pat in patterns:
    ms = list(re.finditer(pat, d))
    print('PATTERN', pat, 'count', len(ms))
    for m in ms[:8]:
        s = m.group()
        if 'gatewayIP' in s or 'gateway timeout' in s.lower() or 'reverse proxy' in s.lower():
            continue
        print(' ', s[:180])
    if ms:
        print('---')

# search for menu admin gateway link specifically
idx = d.find('大模型接口网关')
while idx >= 0:
    chunk = d[max(0,idx-500):idx+800]
    if 'url' in chunk.lower() or 'href' in chunk.lower() or 'external' in chunk.lower():
        print('CHUNK AT', idx)
        print(chunk)
        print('====')
    idx = d.find('大模型接口网关', idx+1)
PY
