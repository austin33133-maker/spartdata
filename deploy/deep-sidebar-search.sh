#!/bin/bash
python3 << 'PY'
import subprocess
assets = ['/assets/tools-CepjCy2r.js','/assets/react-components-BnylIsR_.js','/assets/index-4Flal_qk.js','/assets/i18n-CW7A9V7K.js']
terms = ['网关管理','返回站点','Gateway','gateway','externalLink','api_info','ADMIN','大模型']
for asset in assets:
    data = subprocess.check_output(['curl','-s', f'http://127.0.0.1:3000{asset}'])
    text = data.decode('utf-8','ignore')
    found = [t for t in terms if t in text]
    print(asset, len(text), found)

d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
# find sidebar footer admin links section - search 返回
for key in ['Back to','back to','返回','站点','Site','homepage','Homepage','gateway management','Gateway management']:
    idx = d.find(key)
    print(key, idx)
    if idx>=0:
        print(d[max(0,idx-150):idx+350])
        print('---')

# Look for lf default modules definition - search channel management module list
idx = d.find('系统管理功能')
while idx >= 0:
    print(d[idx:idx+1200])
    print('====')
    idx = d.find('系统管理功能', idx+1)
PY
