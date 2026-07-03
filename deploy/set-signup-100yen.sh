#!/usr/bin/env bash
# 新規登録ボーナス: ¥100 = 100 pt = 333333 quota ($1=500k, ¥150=$1)
set -euo pipefail
DB=/opt/spartdata-newapi/data/one-api.db
QUOTA_100YEN=333333
BK=/opt/spartdata-newapi/data/one-api.db.bak-$(date +%Y%m%d-%H%M%S)

sudo cp "$DB" "$BK"
echo "Backup: $BK"

sudo docker stop spartdata-newapi || true

sudo sqlite3 "$DB" "UPDATE options SET value='${QUOTA_100YEN}' WHERE key='QuotaForNewUser';"
sudo sqlite3 "$DB" "UPDATE options SET value='Spart Data へようこそ。新規登録で ¥100（100 pt）プレゼント。Console: https://www.spartdata.com/console/chat' WHERE key='HomePageContent';"

echo "QuotaForNewUser:"
sudo sqlite3 "$DB" "SELECT key, value FROM options WHERE key='QuotaForNewUser';"

sudo docker start spartdata-newapi
echo "Done: new users get ¥100 (100 pt / quota ${QUOTA_100YEN})"
