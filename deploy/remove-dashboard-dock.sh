#!/usr/bin/env bash
# Remove Spart creation dock iframe from New API /dashboard (blocks channel edit modals).
set -euo pipefail

SPART=/etc/nginx/sites-enabled/spart
MARKER="# spartdata-dashboard-dock"

if [ ! -f "$SPART" ]; then
  echo "WARN: $SPART not found"
  exit 0
fi

python3 <<'PY'
from pathlib import Path
import re

SPART = Path("/etc/nginx/sites-enabled/spart")
text = SPART.read_text(encoding="utf-8", errors="ignore")
MARKER = "# spartdata-dashboard-dock"

if MARKER not in text:
    print("==> Dashboard dock inject not present; nothing to remove")
    raise SystemExit(0)

# Remove marker line + sub_filter line + spacer style inject (multi-line block)
pattern = re.compile(
    r"\n\s*" + re.escape(MARKER) + r"\n\s*proxy_set_header Accept-Encoding \"\";\n"
    r"\s*sub_filter '</body>' '[^']*spart-creation-dock[^']*'</body>';\n",
    re.MULTILINE,
)
new_text, n = pattern.subn("\n", text, count=1)
if n == 0:
    # Fallback: strip lines containing marker or spart-creation-dock
    lines = []
    skip_next = False
    for line in text.splitlines(keepends=True):
        if MARKER in line:
            skip_next = True
            continue
        if skip_next and "sub_filter" in line and "spart-creation-dock" in line:
            skip_next = False
            continue
        if "spart-creation-dock" in line or "spart-dock-spacer" in line:
            continue
        lines.append(line)
    new_text = "".join(lines)

SPART.write_text(new_text, encoding="utf-8")
print("==> Removed dashboard creation dock inject from nginx")
PY

echo "==> Test & reload nginx"
sudo nginx -t
sudo systemctl reload nginx
echo "==> Done. /dashboard no longer injects bottom creation dock."
