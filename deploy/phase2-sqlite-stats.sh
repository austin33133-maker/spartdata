#!/bin/bash
DB="/opt/spartdata-newapi/data/one-api.db"
echo "=== tables ==="
sqlite3 "$DB" ".tables"
echo "=== counts ==="
sqlite3 "$DB" "SELECT 'users', COUNT(*) FROM users;"
sqlite3 "$DB" "SELECT 'logs', COUNT(*) FROM logs;"
sqlite3 "$DB" "SELECT 'channels', COUNT(*) FROM channels;"
sqlite3 "$DB" "SELECT 'tokens', COUNT(*) FROM tokens;"
