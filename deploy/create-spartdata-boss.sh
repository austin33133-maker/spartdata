#!/bin/bash
# Create or reset admin user spartdata-boss in New API SQLite.
set -e
DB="/opt/spartdata-newapi/data/one-api.db"
USER="spartdata-boss"
PASS='A123123$'
EMAIL="spartdata@sohu.com"

if [ ! -f "$DB" ]; then
  echo "ERROR: $DB not found"
  exit 1
fi

HASH=$(python3 -c "import bcrypt; print(bcrypt.hashpw(b'''$PASS''', bcrypt.gensalt(rounds=10)).decode())")

EXISTING=$(sudo sqlite3 "$DB" "SELECT id FROM users WHERE username='$USER';")

if [ -n "$EXISTING" ]; then
  echo "==> Reset password for $USER (id=$EXISTING)"
  sudo sqlite3 "$DB" "UPDATE users SET password='$HASH', role=100, status=1, email='$EMAIL', deleted_at=NULL WHERE id=$EXISTING;"
else
  echo "==> Create admin $USER"
  NOW=$(date +%s)
  sudo sqlite3 "$DB" "INSERT INTO users (username, password, display_name, role, status, email, quota, used_quota, request_count, \"group\", created_at) VALUES ('$USER', '$HASH', '$USER', 100, 1, '$EMAIL', 0, 0, 0, 'default', $NOW);"
fi

echo "==> Admin users:"
sqlite3 "$DB" "SELECT id, username, email, role FROM users WHERE role=100;"
