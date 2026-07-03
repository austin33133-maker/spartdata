#!/usr/bin/env bash
set -e
APP=/opt/spartdata-web
sudo tar -xzf /tmp/spartdata-web-launch.tgz -C "$APP"
sudo chown -R ubuntu:ubuntu "$APP"
cd "$APP"
npm install
rm -rf .next
npm run build
pm2 restart spartdata-web --update-env
sed -i 's/\r$//' deploy/fix-launch-blockers.sh deploy/spart-qa.sh
bash deploy/fix-launch-blockers.sh
echo "=== verify ==="
curl -s -X POST http://127.0.0.1:3002/api/studio/auth/register -H "Content-Type: application/json" -d '{"username":"x","password":""}'
echo
curl -sI -H "Host: www.spartdata.com" http://127.0.0.1/dashboard/console/channel | head -6
curl -s -H "Host: www.spartdata.com" http://127.0.0.1/robots.txt | head -8
curl -s -H "Host: www.spartdata.com" http://127.0.0.1/privacy | head -3
python3 deploy/phase3-prelaunch-audit.py | tail -8
