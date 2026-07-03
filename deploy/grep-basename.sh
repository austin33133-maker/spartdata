#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
for term in ['basename', '/overview', 'overview', 'detail', 'BrowserRouter', 'createBrowserRouter']:
    if term in ['overview', 'detail']:
        continue
    i = d.find(term)
    print(term, i)
# find routes with overview
import re
for m in re.finditer(r'to:"/[^"]+"', d):
    s = m.group()
    if 'overview' in s or 'detail' in s:
        print(s)
PY
