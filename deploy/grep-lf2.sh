#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi.js','r',encoding='utf-8',errors='ignore').read()
import re
for m in re.finditer(r'.{0,5}lf\(.{0,2000}', d):
    s = m.group()
    if 'channel' in s or 'gateway' in s.lower() or 'admin' in s.lower():
        print(s[:1500])
        print('====')
        break

# search 管理 in translations near external
for m in re.finditer(r'[\u4e00-\u9fff]{2,8}管理', d):
    s = m.group()
    if '网关' in s or '渠道' in s or '令牌' in s:
        idx = m.start()
        print('CN', s, 'context:', d[max(0,idx-50):idx+80])
PY
