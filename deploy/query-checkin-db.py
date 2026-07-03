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
cur.execute("SELECT `key`, LEFT(value,120) FROM options WHERE value LIKE '%checkin%' OR `key` LIKE '%setting%' ORDER BY `key` LIMIT 40")
for r in cur.fetchall():
    print(r)
cur.execute("SHOW COLUMNS FROM checkins")
print("checkins cols:", [r[0] for r in cur.fetchall()])
conn.close()
