#!/bin/bash
HTML=$(curl -s http://127.0.0.1:3000/dashboard/user)
echo "$HTML" | grep -oE '/assets/[^" ]+\.js' | sort -u
echo "---css---"
echo "$HTML" | grep -oE '/assets/[^" ]+\.css' | sort -u

python3 << 'PY'
import re, subprocess, json
html = subprocess.check_output(['curl','-s','http://127.0.0.1:3000/dashboard/user'], text=True)
assets = sorted(set(re.findall(r'/assets/[^"\']+\.js', html)))
print('main assets', assets)
# also list all js referenced in index js? skip for now
terms = ['网关管理','返回站点','Gateway Management','Back to site','gatewayManage','api_info','ADMIN']
for asset in assets:
    path = asset
    data = subprocess.check_output(['curl','-s', f'http://127.0.0.1:3000{path}'])
    text = data.decode('utf-8','ignore')
    found = [t for t in terms if t in text]
    if found:
        print(asset, 'FOUND', found)
        for t in found:
            i = text.find(t)
            print(' ', t, text[max(0,i-120):i+250])
PY
