#!/usr/bin/env bash
set -euo pipefail
DB=/opt/spartdata-newapi/data/one-api.db
BK=/opt/spartdata-newapi/data/one-api.db.bak-$(date +%Y%m%d-%H%M%S)

sudo cp "$DB" "$BK"
echo "Backup: $BK"

QUOTA_20USD=10000000

echo "Stopping newapi..."
sudo docker stop spartdata-newapi

sudo sqlite3 "$DB" "UPDATE options SET value='${QUOTA_20USD}' WHERE key='QuotaForNewUser';"
sudo sqlite3 "$DB" "UPDATE users SET quota = quota + ${QUOTA_20USD} WHERE role=1 AND deleted_at IS NULL;"

echo "QuotaForNewUser:"
sudo sqlite3 "$DB" "SELECT key, value FROM options WHERE key='QuotaForNewUser';"
echo "Members (quota, USD):"
sudo sqlite3 "$DB" "SELECT id, username, quota, ROUND(quota/500000.0, 2) AS usd FROM users WHERE role=1 AND deleted_at IS NULL;"

echo "Starting newapi..."
sudo docker start spartdata-newapi
echo "Done: new users get \$20 signup; existing members +\$20"
