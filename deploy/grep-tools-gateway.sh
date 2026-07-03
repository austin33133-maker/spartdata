#!/bin/bash
curl -s http://127.0.0.1:3000/assets/tools-CepjCy2r.js -o /tmp/tools.js
python3 << 'PY'
d=open('/tmp/tools.js','r',encoding='utf-8',errors='ignore').read()
for term in ['Gateway','gateway','网关','admin','external','http']:
    idx = d.find(term)
    print(term, idx)
    if idx >= 0:
        print(d[max(0,idx-100):idx+400])
        print('---')
PY

# search index for ADMIN section in sidebar footer
python3 << 'PY'
d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
import re
# find literal ADMIN in JSX
for m in re.finditer(r'ADMIN', d):
    chunk = d[max(0,m.start()-200):m.start()+400]
    if 'sidebar' in chunk.lower() or 'Nav' in chunk or 'admin' in chunk.lower():
        print(chunk)
        print('---')
PY
