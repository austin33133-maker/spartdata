#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
idx = d.find('basename')
print(d[idx:idx+500])
# find all Route paths
import re
paths = re.findall(r'path:"(/[^"]*)"', d)
unique = sorted(set(paths))
for p in unique:
    if 'detail' in p or 'overview' in p or 'channel' in p or 'user' in p or 'console' in p:
        print(p)
print('total paths', len(unique))
PY
