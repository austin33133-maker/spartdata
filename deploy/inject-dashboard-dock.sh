#!/usr/bin/env bash
# Inject Spart Studio creation dock iframe into New API /dashboard HTML responses.
#
# WARNING: z-index 99999 blocks channel edit modals (Submit hidden). Prefer remove-dashboard-dock.sh.
# Only run when explicitly needed: FORCE=1 bash inject-dashboard-dock.sh
set -euo pipefail

if [ "${FORCE:-}" != "1" ]; then
  echo "Refusing to inject dashboard dock (blocks admin modals). Set FORCE=1 to override."
  exit 1
fi

SPART=/etc/nginx/sites-enabled/spart
MARKER="# spartdata-dashboard-dock"

if [ ! -f "$SPART" ]; then
  echo "WARN: $SPART not found; skip dashboard dock inject"
  exit 0
fi

if grep -q "$MARKER" "$SPART"; then
  echo "==> Dashboard dock inject already present"
  exit 0
fi

python3 <<'PY'
from pathlib import Path

SPART = Path("/etc/nginx/sites-enabled/spart")
text = SPART.read_text(encoding="utf-8", errors="ignore")
MARKER = "# spartdata-dashboard-dock"
INJECT = """
        """ + MARKER + """
        proxy_set_header Accept-Encoding "";
        sub_filter '</body>' '<style id="spart-dock-spacer">body{padding-bottom:280px!important}</style><iframe id="spart-creation-dock" src="/embed/creation-dock" title="Spart creation dock" style="position:fixed;bottom:0;left:0;width:100%;height:280px;border:0;z-index:99999;background:transparent"></iframe></body>';
"""

needle = "location ^~ /dashboard/ {"
if needle not in text:
    print("WARN: dashboard location block not found; skip")
    raise SystemExit(0)

if MARKER in text:
    print("already injected")
    raise SystemExit(0)

idx = text.index(needle)
line_end = text.index("\n", idx)
text = text[: line_end + 1] + INJECT + text[line_end + 1 :]
SPART.write_text(text, encoding="utf-8")
print("==> Injected dashboard creation dock iframe")
PY

echo "==> Test & reload nginx"
sudo nginx -t
sudo systemctl reload nginx
echo "==> Dashboard dock ready at /dashboard/* with /embed/creation-dock"
