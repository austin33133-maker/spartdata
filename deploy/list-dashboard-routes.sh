#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
import re
routes = sorted(set(re.findall(r'path:"(/dashboard/[^"]+)"', d)))
for r in routes[:40]:
    print(r)
print('total dashboard routes', len(routes))
# also /channel /user without dashboard prefix
for pat in ['"/channel"', '"/user"', '"/dashboard/overview"', '"/overview"']:
    print(pat, d.find(pat))
PY
