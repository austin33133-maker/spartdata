#!/bin/bash
sudo systemctl restart spart-console-v2 2>/dev/null || {
  pkill -f 'next start -p 3001' 2>/dev/null || true
  sleep 2
  cd /opt/spart-console-v2
  nohup npm start -- -p 3001 >/tmp/console-v2.log 2>&1 &
}
sleep 4
echo "=== redirect overview ==="
curl -sI https://www.spartdata.com/dashboard/overview | head -6
echo "=== channel page ==="
curl -sI https://www.spartdata.com/dashboard/console/channel | head -6
echo "=== sidebar link ==="
grep dashboard /opt/spart-console-v2/components/Sidebar.tsx | head -3
echo "=== nginx rewrite ==="
sed -n '59,85p' /etc/nginx/sites-enabled/spart
