#!/bin/bash
# Remove spartdata-boss from New API SQLite (production).
set -e
DB="/opt/spartdata-newapi/data/one-api.db"

if [ ! -f "$DB" ]; then
  echo "WARN: $DB not found"
  exit 1
fi

USER_ID=$(sqlite3 "$DB" "SELECT id FROM users WHERE username='spartdata-boss';")
if [ -z "$USER_ID" ]; then
  echo "==> spartdata-boss not found (already removed)"
  exit 0
fi

echo "==> Deleting spartdata-boss (id=$USER_ID)"
sudo sqlite3 "$DB" "DELETE FROM tokens WHERE user_id=$USER_ID;"
sudo sqlite3 "$DB" "DELETE FROM users WHERE id=$USER_ID;"
echo "==> Done"
