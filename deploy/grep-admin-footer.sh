#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
for term in ['返回站点','Back to website','Back to site','ADMIN','Gateway','gateway','api_info','externalLink','openInNewTab','LinkExternal','IconLink']:
    idx = 0
    hits = 0
    while hits < 5:
        i = d.find(term, idx)
        if i < 0: break
        chunk = d[max(0,i-150):i+350]
        if 'sidebar' in chunk.lower() or 'Sidebar' in chunk or 'footer' in chunk.lower() or 'Nav' in chunk or 'admin' in chunk.lower():
            print('===', term, 'at', i, '===')
            print(chunk)
            print()
        idx = i + len(term)
        hits += 1
PY
