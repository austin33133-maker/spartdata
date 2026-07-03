#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
idx = d.find('大模型接口网关')
print('count', d.count('大模型接口网关'))
while idx >= 0:
    chunk = d[max(0,idx-400):idx+600]
    if 'sidebar' in chunk.lower() or 'external' in chunk.lower() or 'admin' in chunk.lower() or 'Link' in chunk or 'href' in chunk or 'url' in chunk.lower():
        print('CHUNK at', idx)
        print(chunk)
        print('====')
    idx = d.find('大模型接口网关', idx+1)

# search for api_info sidebar link rendering
for term in ['api_info','apiInfo','API信息','status.api_info']:
    idx = d.find(term)
    print(term, 'first at', idx)
    if idx >= 0:
        print(d[max(0,idx-200):idx+600])
        print('---')
PY
