#!/usr/bin/env bash
set -euo pipefail
DB=/opt/spartdata-newapi/data/one-api.db
QUOTA_20USD=10000000

echo "Before:"
sudo sqlite3 "$DB" "SELECT id, username, role, quota, ROUND(quota/500000.0,2) AS usd FROM users WHERE deleted_at IS NULL ORDER BY id;"

sudo docker stop spartdata-newapi

# Give every member (role=1) a full $20 grant (add 10M quota)
sudo sqlite3 "$DB" "UPDATE users SET quota = quota + ${QUOTA_20USD} WHERE role=1 AND deleted_at IS NULL;"

# Ensure no member ends up below $20 available balance
sudo sqlite3 "$DB" "UPDATE users SET quota = ${QUOTA_20USD} WHERE role=1 AND deleted_at IS NULL AND quota < ${QUOTA_20USD};"

echo ""
echo "After:"
sudo sqlite3 "$DB" "SELECT id, username, role, quota, ROUND(quota/500000.0,2) AS usd FROM users WHERE deleted_at IS NULL AND role=1 ORDER BY id;"

sudo docker start spartdata-newapi
echo "Done: all existing members credited \$20 (min balance \$20)"
