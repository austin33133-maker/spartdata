#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
for term in ['站点', 'Site', 'ADMIN', 'Admin', 'gatewayManage', 'Gateway Manage', 'gateway manage']:
    idx = d.find(term)
    print(term, 'count', d.count(term), 'first', idx)
    if idx >= 0 and term in ['站点', 'ADMIN']:
        # show contexts
        pos = 0
        for _ in range(5):
            i = d.find(term, pos)
            if i < 0: break
            print(' ', d[max(0,i-80):i+120])
            pos = i+1
PY
