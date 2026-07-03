#!/bin/bash
set -euo pipefail
ENV=/opt/spartdata-newapi/.env.mysql
if [ -f "$ENV" ]; then set -a; source "$ENV"; set +a; fi
export MYSQL_HOST="${MYSQL_HOST:-127.0.0.1}"
export MYSQL_PORT="${MYSQL_PORT:-3307}"
export MYSQL_USER="${MYSQL_USER:-spartapi}"
export MYSQL_DATABASE="${MYSQL_DATABASE:-spartdata_newapi}"
SCRIPT=/opt/spartdata-web/deploy/phase2-mysql-query.py

echo "=== channels (MySQL, keys masked) ==="
python3 "$SCRIPT" "
SELECT
  id,
  name,
  type,
  status,
  balance,
  used_quota,
  priority,
  base_url,
  CASE
    WHEN \`key\` IS NULL OR \`key\` = '' THEN 'no-key'
    WHEN LENGTH(\`key\`) <= 12 THEN CONCAT(LEFT(\`key\`, 4), '****')
    ELSE CONCAT(LEFT(\`key\`, 8), '...', RIGHT(\`key\`, 4))
  END AS key_hint,
  LENGTH(\`key\`) AS key_chars
FROM channels
ORDER BY priority DESC, id
"

echo ""
echo "=== channel_models count by channel ==="
python3 "$SCRIPT" "
SELECT channel_id, COUNT(1) AS models
FROM abilities
GROUP BY channel_id
ORDER BY channel_id
" 2>/dev/null || echo "(abilities table n/a)"
