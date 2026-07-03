#!/usr/bin/env python3
"""Run read-only SQL against New API MySQL; stdout JSON array of objects."""
import json
import os
import sys

import pymysql

sql = sys.argv[1] if len(sys.argv) > 1 else "SELECT 1 AS ok"
conn = pymysql.connect(
    host=os.environ.get("MYSQL_HOST", "127.0.0.1"),
    port=int(os.environ.get("MYSQL_PORT", "3306")),
    user=os.environ.get("MYSQL_USER", "spartapi"),
    password=os.environ.get("MYSQL_PASSWORD", ""),
    database=os.environ.get("MYSQL_DATABASE", "spartdata_newapi"),
    charset="utf8mb4",
    cursorclass=pymysql.cursors.DictCursor,
)
try:
    with conn.cursor() as cur:
        cur.execute(sql)
        rows = cur.fetchall()
    print(json.dumps(rows, default=str))
finally:
    conn.close()
