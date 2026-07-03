#!/usr/bin/env bash
# Make Spart Studio the official homepage at https://www.spartdata.com/
set -euo pipefail

SPART=/etc/nginx/sites-enabled/spart
SNIP=/etc/nginx/snippets/spartdata-web.conf
APP=/opt/spartdata-web

echo "==> Install nginx snippet"
sudo cp "$APP/deploy/nginx-spartdata-web.conf" "$SNIP"

echo "==> Disable static marketing homepage at /"
if grep -q 'location = / { try_files /index.html =404; }' "$SPART"; then
  sudo sed -i 's|location = / { try_files /index.html =404; }|# marketing index moved — Studio is / (see spartdata-web.conf)|' "$SPART"
fi

echo "==> Ensure snippet is included"
if ! grep -q 'spartdata-web.conf' "$SPART"; then
  if grep -q 'location = / {' "$SPART"; then
    sudo sed -i '/location = \/ {/i \    include /etc/nginx/snippets/spartdata-web.conf;' "$SPART"
  else
    sudo sed -i '/location \/ {/i \    include /etc/nginx/snippets/spartdata-web.conf;' "$SPART"
  fi
fi


echo "==> Post-deploy stabilize (nginx + showcase sync)"
if [ -f "$APP/scripts/post-deploy-stabilize.sh" ]; then
  sed -i 's/\r$//' "$APP/scripts/post-deploy-stabilize.sh"
  bash "$APP/scripts/post-deploy-stabilize.sh" "$APP"
fi
echo "==> Done"
echo "    https://www.spartdata.com/          — Spart Studio (official homepage)"
echo "    https://www.spartdata.com/create    — 301 → /"
curl -s -o /dev/null -w "    Root HTTP: %{http_code}\n" -H 'Host: www.spartdata.com' http://127.0.0.1/ || true
