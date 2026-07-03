#!/bin/bash
curl -s http://127.0.0.1:3000/assets/i18n-CW7A9V7K.js -o /tmp/i18n.js
wc -c /tmp/i18n.js
python3 << 'PY'
d=open('/tmp/i18n.js','r',encoding='utf-8',errors='ignore').read()
for term in ['网关管理','返回站点','Gateway Management','Back to site','大模型接口网关','gateway','ADMIN']:
    idx = d.find(term)
    print(term, idx)
    if idx >= 0:
        print(d[max(0,idx-100):idx+300])
        print('---')
PY
