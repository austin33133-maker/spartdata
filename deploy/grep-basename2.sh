#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
# find BrowserRouter or Router basename assignment
import re
for m in re.finditer(r'basename[^,]{0,80}', d):
    s = m.group()
    if 'dashboard' in s or 'console' in s or '"/' in s:
        print(s[:120])
# search dashboard/overview string anywhere
print('dashboard/overview', d.find('dashboard/overview'))
print('/detail', d.find('"/detail"'))
# find redirect from / to 
for term in ['Navigate to', 'redirect', '/dashboard', 'homepage']:
    pass
# find initial route / default route
idx = d.find('path:"/"')
print('root path contexts:')
pos=0
for _ in range(5):
    i = d.find('path:"/"', pos)
    if i<0: break
    print(d[i:i+200])
    pos=i+1
PY
