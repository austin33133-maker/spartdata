#!/usr/bin/env python3
from pathlib import Path

p = Path(__file__).resolve().parents[1] / "deploy" / "remote-install-web.sh"
text = p.read_text(encoding="utf-8", errors="replace")
needle = 'sudo chown -R ubuntu:ubuntu "$APP"'
guard = """
# Re-exec after rsync so this run uses the freshly synced deploy scripts.
if [ "${SPART_REMOTE_INSTALL_SYNCED:-}" != "1" ]; then
  export SPART_REMOTE_INSTALL_SYNCED=1
  exec bash "$APP/deploy/remote-install-web.sh" "$ARCHIVE"
fi
"""
if "SPART_REMOTE_INSTALL_SYNCED" not in text:
    text = text.replace(needle, needle + guard)
    p.write_text(text, encoding="utf-8")
    print("added re-exec guard")
else:
    print("re-exec already present")
