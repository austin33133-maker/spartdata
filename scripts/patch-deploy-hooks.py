#!/usr/bin/env python3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

activate = ROOT / "deploy" / "activate-studio-homepage.sh"
text = activate.read_text(encoding="utf-8", errors="replace")
if "post-deploy-stabilize.sh" not in text:
    insert = """
echo "==> Post-deploy stabilize (nginx + showcase sync)"
if [ -f "$APP/scripts/post-deploy-stabilize.sh" ]; then
  sed -i 's/\\r$//' "$APP/scripts/post-deploy-stabilize.sh"
  bash "$APP/scripts/post-deploy-stabilize.sh" "$APP"
fi
"""
    old = """echo "==> Test & reload nginx"
sudo nginx -t
sudo systemctl reload nginx

"""
    if old in text:
        text = text.replace(old, insert)
    else:
        text = text.rstrip() + insert
    activate.write_text(text, encoding="utf-8")
    print("patched activate-studio-homepage.sh")

remote = ROOT / "deploy" / "remote-install-web.sh"
text2 = remote.read_text(encoding="utf-8", errors="replace")
if "post-deploy-stabilize.sh" not in text2:
    block = """
if [ -f scripts/post-deploy-stabilize.sh ]; then
  echo "==> Final stabilize (nginx + showcase)"
  sed -i 's/\\r$//' scripts/post-deploy-stabilize.sh
  bash scripts/post-deploy-stabilize.sh "$APP"
fi

"""
    text2 = text2.replace(
        'echo "==> Done. Check https://www.spartdata.com/admin"',
        block + 'echo "==> Done. Check https://www.spartdata.com/admin"',
    )
    remote.write_text(text2, encoding="utf-8")
    print("patched remote-install-web.sh")
