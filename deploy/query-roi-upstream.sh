#!/bin/bash
echo "=== channels (upstream) ==="
sqlite3 /opt/spartdata-newapi/data/one-api.db "SELECT id, name, status, balance, used_quota, substr(base_url,1,40) FROM channels;"

echo "=== founder ROI keywords ==="
grep -n 'business-overview\|ROI\|回报\|上游\|balance' /var/www/spart/founder.html 2>/dev/null | head -20 || true

echo "=== admin upstream ==="
grep -n 'upstream\|上游\|ROI\|balance' /var/www/spart/admin.html 2>/dev/null | head -20 || true
