#!/usr/bin/env bash
set -euo pipefail
set -a
# shellcheck disable=SC1091
source /opt/spartdata-newapi/.env.mysql
set +a
export MYSQL_HOST=127.0.0.1
export MYSQL_PORT=3307
python3 /opt/spartdata-web/deploy/phase2-mysql-query.py \
  "SELECT id, username, email, role FROM users WHERE role=100 OR username IN ('max-1688','spartdata-boss') OR email IN ('max-1688@outlook.com','spartdata@sohu.com') ORDER BY id"
