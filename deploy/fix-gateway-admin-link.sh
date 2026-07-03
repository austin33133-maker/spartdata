#!/bin/bash
set -euo pipefail

NGINX_SITE="/etc/nginx/sites-enabled/spart"
SIDEBAR="/opt/spart-console-v2/components/Sidebar.tsx"
AUTH_CURSOR="/var/www/spart/assets/brand/spart-auth-cursor.js"
AUTH_BOOT="/var/www/spart/assets/brand/spart-auth-boot-inline.js"

ADMIN_URL="https://www.spartdata.com/dashboard/console/channel"

echo "=== 1) Patch nginx dashboard rewrite ==="
sudo cp "$NGINX_SITE" "${NGINX_SITE}.bak-gateway-fix-$(date +%Y%m%d-%H%M%S)"

python3 << 'PY'
from pathlib import Path
path = Path("/etc/nginx/sites-enabled/spart")
text = path.read_text()

old_block = """    location ^~ /dashboard/ {
        proxy_pass http://127.0.0.1:3000;"""

new_block = """    location = /dashboard/overview {
        return 301 https://www.spartdata.com/dashboard/console/channel;
    }
    location ^~ /dashboard/ {
        rewrite ^/dashboard/?(.*)$ /$1 break;
        proxy_pass http://127.0.0.1:3000;"""

if old_block not in text:
    raise SystemExit("nginx dashboard block not found; abort")
text = text.replace(old_block, new_block, 1)

old_redirect = """    location = /dashboard {
        return 301 https://www.spartdata.com/dashboard/overview;
    }"""
new_redirect = """    location = /dashboard {
        return 301 https://www.spartdata.com/dashboard/console/channel;
    }"""
text = text.replace(old_redirect, new_redirect, 1)

path.write_text(text)
print("nginx patched")
PY

echo "=== 2) Patch console v2 sidebar admin link ==="
sudo cp "$SIDEBAR" "${SIDEBAR}.bak-gateway-fix"

python3 << PY
from pathlib import Path
path = Path("$SIDEBAR")
text = path.read_text()
old = '''              <a
                href="https://www.spartdata.com/dashboard/overview"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-muted-foreground hover:bg-accent/60 hover:text-foreground"
              >'''
new = '''              <a
                href="$ADMIN_URL"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-muted-foreground hover:bg-accent/60 hover:text-foreground"
              >'''
if old not in text:
    raise SystemExit("Sidebar admin link block not found")
path.write_text(text.replace(old, new, 1))
print("sidebar patched")
PY

echo "=== 3) Patch auth redirect targets ==="
for f in "$AUTH_CURSOR" "$AUTH_BOOT"; do
  if [ -f "$f" ]; then
    sudo sed -i "s|/dashboard/overview|/dashboard/console/channel|g" "$f"
    echo "patched $f"
  fi
done

echo "=== 4) Test nginx and reload ==="
sudo nginx -t
sudo systemctl reload nginx

echo "=== 5) Rebuild console v2 ==="
cd /opt/spart-console-v2
if [ -f package.json ]; then
  npm run build
  sudo systemctl restart spart-console-v2 2>/dev/null || {
    # fallback: restart root npm process if no systemd unit
    pkill -f "next start -p 3001" || true
    sleep 2
    nohup npm start -- -p 3001 >/tmp/console-v2.log 2>&1 &
  }
fi

echo "=== 6) Verify paths ==="
for p in /dashboard/overview /dashboard/console/channel; do
  code=$(curl -s -o /dev/null -w '%{http_code}' -L "https://www.spartdata.com${p}")
  echo "$code $p"
done

echo "Done. Admin gateway URL: $ADMIN_URL"
