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
cur.execute("SELECT id, username, role FROM users ORDER BY id")
print("=== users ===")
for r in cur.fetchall():
    print(r)
cur.execute("SHOW TABLE STATUS LIKE 'users'")
row = cur.fetchone()
print("AUTO_INCREMENT:", row[10] if row else None)
cur.execute(
    "SELECT TABLE_NAME, COLUMN_NAME FROM information_schema.KEY_COLUMN_USAGE "
    "WHERE REFERENCED_TABLE_NAME='users' AND TABLE_SCHEMA=DATABASE()"
)
print("=== FK refs to users ===")
for r in cur.fetchall():
    print(r)
conn.close()
