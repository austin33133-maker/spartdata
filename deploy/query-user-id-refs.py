#!/usr/bin/env python3
import os
import pymysql

for line in open("/opt/spartdata-newapi/.env.mysql", encoding="utf-8"):
    line = line.strip()
    if line and "=" in line and not line.startswith("#"):
        k, v = line.split("=", 1)
        os.environ.setdefault(k, v)

conn = pymysql.connect(
    host=os.environ.get("MYSQL_HOST", "127.0.0.1"),
    port=int(os.environ.get("MYSQL_PORT", "3307")),
    user=os.environ["MYSQL_USER"],
    password=os.environ["MYSQL_PASSWORD"],
    database=os.environ["MYSQL_DATABASE"],
    charset="utf8mb4",
)
cur = conn.cursor()
cur.execute(
    "SELECT TABLE_NAME, COLUMN_NAME FROM information_schema.COLUMNS "
    "WHERE TABLE_SCHEMA=DATABASE() AND COLUMN_NAME IN ('user_id', 'userId')"
)
tables = cur.fetchall()
print("=== columns user_id ===")
for table, col in tables:
    print(table, col)
    try:
        cur.execute(f"SELECT COUNT(*) FROM `{table}` WHERE `{col}` IN (41, 42)")
        n = cur.fetchone()[0]
        if n:
            print(f"  rows for 41/42: {n}")
    except Exception as e:
        print(f"  skip: {e}")
conn.close()
