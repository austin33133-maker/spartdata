#!/bin/bash
python3 << 'PY'
d=open('/tmp/newapi-live.js','r',encoding='utf-8',errors='ignore').read()
# Find layout footer with back link - search SidebarFooter or similar
for term in ['SidebarFooter', 'sidebar-footer', 'sidebarFooter', 'footerLinks', 'FooterLinks', 'adminFooter', 'AdminFooter', 'ConsoleSider', 'LayoutSider', 'SiderFooter']:
    i = d.find(term)
    print(term, i)

# search for item with isExternal in admin context
import re
for m in re.finditer(r'isExternal:!0[^}]{0,400}', d):
    s = m.group()
    if 'admin' in s.lower() or 'gateway' in s.lower() or 'url' in s.lower() or 'http' in s.lower():
        print('external block:', s[:400])
        print('---')
PY
