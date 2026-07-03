#!/usr/bin/env bash
set -e
APP=/opt/spartdata-web
sudo cp /tmp/CreationDock.tsx "$APP/components/creation/"
sudo cp /tmp/ChatWaterfallPanel.tsx "$APP/components/creation/"
sudo cp /tmp/PlatformShell.tsx "$APP/components/platform/"
sudo cp /tmp/zh-CN.ts "$APP/lib/i18n/messages/"
sudo cp /tmp/en.ts "$APP/lib/i18n/messages/"
sudo cp /tmp/HomeClient.tsx "$APP/app/"
sudo cp /tmp/page.tsx "$APP/app/workflows/" 2>/dev/null || true
for d in workflows video-effect inspiration image-model models gallery; do
  if [ -f "/tmp/page.tsx" ] && [ "$d" = "workflows" ]; then continue; fi
done
sudo cp /tmp/page.tsx "$APP/app/workflows/page.tsx"
# pages were all named page.tsx - need individual names from scp batch
# Re-copy from explicit uploads below
