#!/usr/bin/env bash
# New user signup: 20 pt (LibLib-style starter pack)
set -euo pipefail
DB=/opt/spartdata-newapi/data/one-api.db
QUOTA=20
BK=/opt/spartdata-newapi/data/one-api.db.bak-$(date +%Y%m%d-%H%M%S)

sudo cp "$DB" "$BK"
echo "Backup: $BK"

sudo docker stop spartdata-newapi || true

sudo sqlite3 "$DB" "UPDATE options SET value='${QUOTA}' WHERE key='QuotaForNewUser';"
sudo sqlite3 "$DB" "UPDATE options SET value='Welcome to Spart Data! New users get 20 pt + 20 pt daily. Studio: https://www.spartdata.com/' WHERE key='HomePageContent';"

echo "QuotaForNewUser:"
sudo sqlite3 "$DB" "SELECT key, value FROM options WHERE key='QuotaForNewUser';"

sudo docker start spartdata-newapi
echo "Done: new users get ${QUOTA} pt"
