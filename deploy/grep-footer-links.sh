#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
for term in ['IconExternalOpen', 'IconLink', 'ExternalOpen', 'link-external', 'arrow-left', 'ArrowLeft', '返回', 'BackTo', 'backTo', 'homepage', 'siteHome']:
    idx = 0
    n = 0
    while n < 8:
        i = d.find(term, idx)
        if i < 0: break
        chunk = d[max(0,i-120):i+280]
        if any(x in chunk for x in ['sidebar', 'Sidebar', 'collapse', 'ADMIN', 'admin', 'footer', '返回', '站点', 'gateway', 'Gateway', 'external']):
            print('===', term, i, '===')
            print(chunk)
        idx = i + len(term)
        n += 1
PY
