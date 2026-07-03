#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
# find createBrowserRouter or RouterProvider config
for term in ['createBrowserRouter', 'RouterProvider', 'BrowserRouter', 'basename:', 'basename:"', "basename:'"]:
    idx = 0
    n = 0
    while n < 5:
        i = d.find(term, idx)
        if i < 0: break
        print('===', term, i, '===')
        print(d[max(0,i-80):i+200])
        idx = i + len(term)
        n += 1
PY
