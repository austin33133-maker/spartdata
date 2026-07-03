#!/bin/bash
set -euo pipefail
python3 -m pip install -q pymysql 2>/dev/null || true
python3 /opt/spartdata-web/deploy/harden-newapi-options-mysql.py
