#!/usr/bin/env python3
import os, pymysql
for line in open("/opt/spartdata-newapi/.env.mysql"):
    line=line.strip()
    if line and "=" in line and not line.startswith("#"):
        k,v=line.split("=",1); os.environ.setdefault(k,v)
conn=pymysql.connect(host=os.environ.get("MYSQL_HOST","127.0.0.1"),port=int(os.environ.get("MYSQL_PORT","3307")),user=os.environ["MYSQL_USER"],password=os.environ["MYSQL_PASSWORD"],database=os.environ["MYSQL_DATABASE"],charset="utf8mb4")
cur=conn.cursor()
cur.execute("UPDATE users SET quota=500000000 WHERE deleted_at IS NULL")
print("updated users", cur.rowcount)
conn.commit()
conn.close()
