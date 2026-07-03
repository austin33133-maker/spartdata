#!/usr/bin/env python3
from pathlib import Path

SPART = Path("/etc/nginx/sites-enabled/spart")
text = SPART.read_text(encoding="utf-8", errors="ignore")
MARKER = "# spartdata-dashboard-dock"
if MARKER not in text:
    print("==> Dashboard dock inject not present")
    raise SystemExit(0)

lines = []
skip = False
for line in text.splitlines(keepends=True):
    if MARKER in line:
        skip = True
        continue
    if skip and "sub_filter" in line and "spart-creation-dock" in line:
        skip = False
        continue
    if "spart-creation-dock" in line or "spart-dock-spacer" in line:
        continue
    lines.append(line)

SPART.write_text("".join(lines), encoding="utf-8")
print("==> Removed dashboard creation dock from nginx")
