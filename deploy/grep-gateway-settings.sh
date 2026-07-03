#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
import re
# find setting fields with Gateway in name
for m in re.finditer(r'field:"[^"]*[Gg]ateway[^"]*"', d):
    print(m.group())
for m in re.finditer(r'Gateway[A-Za-z]+', d):
    s = m.group()
    if len(s) < 40:
        pass
# unique Gateway* identifiers
ids = sorted(set(re.findall(r'Gateway[A-Z][A-Za-z0-9_]*', d)))
print('Gateway ids', ids[:30])
for m in re.finditer(r'[A-Za-z_]*[Gg]ateway[A-Za-z_]*', d):
    s = m.group()
    if len(s) > 8 and len(s) < 35 and s not in ['gatewayIP','gateways']:
        pass
terms = sorted(set(re.findall(r'[A-Za-z_]{0,20}[Gg]ateway[A-Za-z_]{0,20}', d)))
for t in terms:
    if 'gatewayIP' in t or t in ['gateways','gateway']:
        continue
    if any(x in t for x in ['Url','URL','Link','Admin','Manage','Setting','Address']):
        print('term', t)
PY
