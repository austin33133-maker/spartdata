#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
# unicode escaped chinese
import codecs
for s in ['返回站点', '网关管理', '管理员']:
    esc = ''.join('\\u%04x' % ord(c) for c in s)
    print(s, 'escaped', esc[:40], 'found', esc in d, d.find(esc))
    print('plain found', d.find(s))

# search for api_info sidebar links in layout - status.api_info
for term in ['api_info.map', 'api_info&&', 'api_info?', 'status.api_info', '.api_info']:
    idx = d.find(term)
    print(term, idx)
    if idx >= 0:
        print(d[max(0,idx-200):idx+800])
PY
