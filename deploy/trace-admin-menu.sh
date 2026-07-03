#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
# find O.map(_=>S(_)) admin section and trace O definition
anchor = 'O.map(_=>S(_))'
idx = d.find(anchor)
print('anchor', idx)
# search backwards for O= useMemo
start = max(0, idx-8000)
chunk = d[start:idx+200]
# find last O= before anchor
pos = chunk.rfind('O=')
print('O= at relative', pos)
print(chunk[pos:pos+2500])
PY
