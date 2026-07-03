#!/usr/bin/env python3
from pathlib import Path

p = Path("/etc/nginx/snippets/spartdata-web.conf")
text = p.read_text(encoding="utf-8", errors="replace")
lines = text.splitlines()
out = []
for line in lines:
    if "location = /ai-chat" in line and line.strip().startswith("#"):
        out.append("# AI chat (Liblib)")
        out.append("location = /ai-chat {")
    elif line.strip() == "# AI chat (Liblib)\\nlocation = /ai-chat {":
        out.append("# AI chat (Liblib)")
        out.append("location = /ai-chat {")
    else:
        out.append(line)
p.write_text("\n".join(out) + "\n")
print("nginx ai-chat block fixed")
