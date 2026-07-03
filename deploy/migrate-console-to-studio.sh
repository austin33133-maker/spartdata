#!/usr/bin/env bash
# Route legacy /console/* (spart-console-v2 :3001) → Spart Studio image generator.
set -euo pipefail

SPART=/etc/nginx/sites-enabled/spart
MARKER="# spartdata-console-studio-redirect"
STUDIO="https://www.spartdata.com/ai-tool/image-generator"

if [ ! -f "$SPART" ]; then
  echo "WARN: $SPART not found; skip console migration"
  exit 0
fi

python3 <<PY
from pathlib import Path
import re

SPART = Path("/etc/nginx/sites-enabled/spart")
text = SPART.read_text(encoding="utf-8", errors="ignore")
MARKER = "# spartdata-console-studio-redirect"
STUDIO = "https://www.spartdata.com/ai-tool/image-generator"

if MARKER in text:
    print("==> Console → Studio redirect already applied")
    raise SystemExit(0)

# All legacy links that pointed at /console/chat
text = text.replace("https://www.spartdata.com/console/chat", STUDIO)

# Replace proxy block for /console/chat
chat_pattern = r"    location = /console/chat \{[^}]*proxy_pass http://127\.0\.0\.1:3001/console/chat;[^}]*\}\n"
chat_replacement = f"""    location = /console/chat {{
        {MARKER}
        return 302 {STUDIO};
    }}
"""
if re.search(chat_pattern, text, flags=re.S):
    text = re.sub(chat_pattern, chat_replacement, text, count=1)
else:
    print("WARN: /console/chat proxy block not found")

# /console root → Studio (was 301 to /console/chat)
console_pattern = r"    location = /console \{[^}]*return 301[^}]*\}\n"
console_replacement = f"""    location = /console {{
        {MARKER}
        return 302 {STUDIO};
    }}
"""
if re.search(console_pattern, text, flags=re.S):
    text = re.sub(console_pattern, console_replacement, text, count=1)
else:
    print("WARN: /console redirect block not found")

SPART.write_text(text, encoding="utf-8")
print("==> Patched nginx: /console/* → Studio image generator")
PY

echo "==> Test & reload nginx"
sudo nginx -t
sudo systemctl reload nginx
echo "==> Done: $STUDIO"
