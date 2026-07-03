#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi.js','r',encoding='utf-8',errors='ignore').read()
# find function lf( - default sidebar
idx = d.find('function lf(')
if idx < 0:
    idx = d.find('lf=function')
    idx2 = d.find('lf=(', idx if idx>=0 else 0)
    print('lf= at', idx2)
    if idx2>=0:
        print(d[idx2:idx2+2500])
else:
    print(d[idx:idx+3500])

print('\n=== search gateway in sidebar context ===')
for term in ['gateway:', 'gateway,', '"gateway"', "'gateway'", 'itemKey:"gateway"', 'itemKey:\'gateway\'', 'to:"/gateway', 'gatewayManage', 'GatewayManage']:
    pos = 0
    count = 0
    while True:
        i = d.find(term, pos)
        if i < 0: break
        count += 1
        chunk = d[max(0,i-80):i+200]
        if 'sidebar' in chunk.lower() or 'admin' in chunk.lower() or 'external' in chunk.lower() or 'url' in chunk.lower():
            print(term, 'at', i, ':', chunk[:220])
        pos = i + len(term)
    if count:
        print(term, 'total', count)
PY
