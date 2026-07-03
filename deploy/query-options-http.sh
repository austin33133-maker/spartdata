#!/bin/bash
echo "=== options containing http ==="
sqlite3 /opt/spartdata-newapi/data/one-api.db "SELECT key, substr(value,1,500) FROM options WHERE value LIKE '%http%' OR value LIKE '%gateway%' OR value LIKE '%Gateway%';"

echo "=== admin user settings ==="
sqlite3 /opt/spartdata-newapi/data/one-api.db "SELECT id, username, substr(setting,1,800) FROM users WHERE role=100;"

echo "=== theme.frontend ==="
sqlite3 /opt/spartdata-newapi/data/one-api.db "SELECT length(value), substr(value,1,1000) FROM options WHERE key='theme.frontend';"
