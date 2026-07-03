#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
# Search for /dashboard as string
count = d.count('/dashboard')
print('count /dashboard', count)
idx = 0
for _ in range(min(20, count)):
    i = d.find('/dashboard', idx)
    if i < 0: break
    print(d[max(0,i-40):i+80])
    idx = i + 1
PY
