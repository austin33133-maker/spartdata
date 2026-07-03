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
cur.execute("SELECT `key`, value FROM options ORDER BY `key`")
print("=== quota/checkin related ===")
for r in cur.fetchall():
    k = r[0].lower()
    if "check" in k or "quota" in k:
        print(r)
cur.execute("SELECT id, username, quota, used_quota FROM users ORDER BY id")
print("=== users ===")
for r in cur.fetchall():
    print(r)
conn.close()
