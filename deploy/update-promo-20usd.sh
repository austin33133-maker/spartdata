#!/usr/bin/env bash
set -euo pipefail
I18N=/var/www/spart/assets/portal-pages-i18n.json
sudo cp "$I18N" "${I18N}.bak-$(date +%Y%m%d-%H%M%S)"
sudo sed -i 's/100 Credits/$20 Credit (3000 pt)/g' "$I18N"
sudo sed -i 's/100 Credit/$20 Credit (3000 pt)/g' "$I18N"
sudo sed -i 's/注册 Credits/注册 $20 额度/g' "$I18N"
echo "Updated $I18N"

DB=/opt/spartdata-newapi/data/one-api.db
sudo docker stop spartdata-newapi
sudo sqlite3 "$DB" "UPDATE options SET value='Welcome to Spart Data. Sign up and get \$20 USD credit (3000 pt). Console: https://www.spartdata.com/console/chat' WHERE key='HomePageContent';"
sudo docker start spartdata-newapi
echo "Updated HomePageContent"
