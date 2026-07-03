#!/usr/bin/env python3
from pathlib import Path

p = Path("/etc/nginx/nginx.conf")
text = p.read_text(encoding="utf-8")
bad = "limit_req_zone  zone=spart_studio_register:10m rate=3r/m;"
good_register = "limit_req_zone $binary_remote_addr zone=spart_studio_register:10m rate=3r/m;"
good_login = "limit_req_zone $binary_remote_addr zone=spart_studio_login:10m rate=10r/m;"
if bad in text:
    text = text.replace(bad, good_register)
if good_register not in text:
    text = text.replace("http {\n", "http {\n    " + good_register + "\n", 1)
if good_login not in text:
    text = text.replace(good_register + "\n", good_register + "\n    " + good_login + "\n", 1)
p.write_text(text, encoding="utf-8")
print("fixed nginx.conf")
