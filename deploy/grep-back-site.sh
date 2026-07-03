#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
for term in ['Back to website', 'Back to site', 'Back to home', 'Return to site', 'back to website', 'Go to site', '回到站点', '回到网站']:
    i = d.find(term)
    print(term, i)
    if i>=0:
        print(d[max(0,i-150):i+300])

# Search api_info rendering in sidebar footer - look for description field usage with external
import re
for m in re.finditer(r'api_info', d):
    chunk = d[max(0,m.start()-100):m.start()+500]
    if 'map' in chunk or 'href' in chunk or 'Link' in chunk or 'external' in chunk:
        print('api_info ctx:', chunk[:600])
        print('---')
PY
