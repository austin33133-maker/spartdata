#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
idx = 0
while True:
    i = d.find('dashboard', idx)
    if i < 0: break
    chunk = d[max(0,i-60):i+100]
    if 'path' in chunk or 'basename' in chunk or 'href' in chunk or 'Router' in chunk:
        print(chunk.replace('\n',' '))
        print('---')
    idx = i + 1
PY
