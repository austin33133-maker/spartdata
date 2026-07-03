#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
idx=4824303
print(d[max(0,idx-500):idx+1500])
print('\n=== search 返回站点 ===')
idx2=d.find('返回站点')
print('idx', idx2)
if idx2>=0:
    print(d[max(0,idx2-300):idx2+800])
PY
