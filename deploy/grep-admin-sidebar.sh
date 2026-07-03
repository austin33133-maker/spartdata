#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
import re
# find admin sidebar render with external link
for m in re.finditer(r'.{0,30}ADMIN.{0,400}', d):
    s = m.group()
    if 'external' in s.lower() or 'gateway' in s.lower() or 'Link' in s:
        print(s[:500])
        print('---')

# search translation keys containing 网关
for m in re.finditer(r'[\u4e00-\u9fff]*网关[\u4e00-\u9fff]*', d):
    s = m.group()
    if len(s) <= 20:
        idx = m.start()
        # only print unique
        pass
terms=set()
for m in re.finditer(r'[\u4e00-\u9fff]{2,10}网关[\u4e00-\u9fff]{0,10}', d):
    terms.add(m.group())
print('gateway chinese terms:', sorted(terms)[:30])

# find openInNewTab near admin section
idx = d.find('openInNewTab')
while idx >= 0:
    chunk = d[max(0,idx-300):idx+500]
    if 'admin' in chunk.lower() or 'Admin' in chunk or 'ADMIN' in chunk or 'externalLink' in chunk:
        print('openInNewTab context:')
        print(chunk)
        print('====')
    idx = d.find('openInNewTab', idx+1)

PY
