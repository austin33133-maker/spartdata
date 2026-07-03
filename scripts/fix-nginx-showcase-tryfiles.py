#!/usr/bin/env python3
from pathlib import Path

p = Path("/etc/nginx/snippets/spartdata-web.conf")
out = []
in_showcase = False
for line in p.read_text(encoding="utf-8", errors="replace").splitlines():
    if line.strip().startswith("location ^~ /showcase/"):
        in_showcase = True
    elif in_showcase and line.strip().startswith("location "):
        in_showcase = False
    elif in_showcase and "try_files $uri =404;" in line:
        continue
    out.append(line)
p.write_text("\n".join(out) + "\n")
print("removed try_files from showcase block")
