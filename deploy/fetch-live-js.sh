#!/bin/bash
HTML=$(curl -s http://127.0.0.1:3000/dashboard/user)
JS=$(echo "$HTML" | grep -o 'src="/assets/[^"]*\.js"' | head -1 | sed 's/src="//;s/"//')
echo "JS=$JS"
curl -s "http://127.0.0.1:3000$JS" -o /tmp/newapi-live.js
wc -c /tmp/newapi-live.js
python3 << 'PY'
d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
for term in ['网关管理','返回站点','收起侧边栏','ADMIN','externalLink','api_info','gateway']:
    idx = d.find(term)
    print(term, idx)
    if idx >= 0 and term in ['网关管理','返回站点','收起侧边栏']:
        print(d[max(0,idx-200):idx+400])
PY
