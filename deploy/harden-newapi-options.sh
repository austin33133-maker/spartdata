#!/bin/bash
# Tighten New API options for launch: lower new-user quota, keep registration on.
set -e
DB="/opt/spartdata-newapi/data/one-api.db"

if [ ! -f "$DB" ]; then
  echo "WARN: $DB not found"
  exit 0
fi

upsert() {
  local key="$1"
  local val="$2"
  local exists
  exists=$(sudo sqlite3 "$DB" "SELECT COUNT(*) FROM options WHERE key='$key';")
  if [ "$exists" = "0" ]; then
    sudo sqlite3 "$DB" "INSERT INTO options (key, value) VALUES ('$key', '$val');"
  else
    sudo sqlite3 "$DB" "UPDATE options SET value='$val' WHERE key='$key';"
  fi
}

echo "==> Harden New API options"
# ~3000 pt display at default exchange — reduce blast radius from fake signups
upsert "QuotaForNewUser" "1000000"
upsert "RegisterEnabled" "true"
upsert "EmailVerificationEnabled" "false"

echo "==> Enable SQLite WAL (better concurrent reads)"
sudo sqlite3 "$DB" "PRAGMA journal_mode=WAL;"

echo "==> Current quota options"
sqlite3 "$DB" "SELECT key, value FROM options WHERE key LIKE '%Quota%' OR key LIKE '%Register%';"
