#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
# Find sidebar component with collapse and admin section - search 收起侧边栏 context
idx = d.find('收起侧边栏')
print('collapse at', idx)
print(d[max(0,idx-3000):idx+500])
PY
