#!/bin/bash
python3 << 'PY'
import re, subprocess
d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
urls = set(re.findall(r'https?://[a-zA-Z0-9._/-]+', d))
for u in sorted(urls):
    if 'gateway' in u.lower() or 'newapi' in u.lower() or 'doc' in u.lower():
        print(u)
print('--- all unique hosts with gateway substring in 200 char window ---')
for m in re.finditer(r'.{0,60}gateway.{0,60}', d, re.I):
    s = m.group()
    if 'http' in s or 'href' in s or 'url' in s.lower():
        print(s[:140])
PY
