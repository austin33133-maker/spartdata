#!/usr/bin/env python3
"""Ensure DeepSeek channel has deepseek-chat ability."""
import json, os, pymysql
for line in open("/opt/spartdata-newapi/.env.mysql"):
    line=line.strip()
    if line and "=" in line and not line.startswith("#"):
        k,v=line.split("=",1); os.environ.setdefault(k,v)
conn=pymysql.connect(host=os.environ.get("MYSQL_HOST","127.0.0.1"),port=int(os.environ.get("MYSQL_PORT","3307")),user=os.environ["MYSQL_USER"],password=os.environ["MYSQL_PASSWORD"],database=os.environ["MYSQL_DATABASE"],charset="utf8mb4",cursorclass=pymysql.cursors.DictCursor)
cur=conn.cursor()
cur.execute("SELECT id FROM channels WHERE name LIKE '%DeepSeek%' LIMIT 1")
row=cur.fetchone()
if not row:
    print(json.dumps({"error":"no deepseek channel"})); raise SystemExit(1)
cid=row["id"]
for model in ("deepseek-chat","deepseek-reasoner"):
    cur.execute("SELECT 1 FROM abilities WHERE channel_id=%s AND model=%s AND `group`='default' LIMIT 1",(cid,model))
    if not cur.fetchone():
        cur.execute("INSERT INTO abilities (`group`,model,channel_id,enabled,priority,weight,tag) VALUES ('default',%s,%s,1,0,0,'')",(model,cid))
cur.execute("UPDATE channels SET models='deepseek-chat,deepseek-reasoner' WHERE id=%s",(cid,))
conn.commit()
cur.execute("SELECT model FROM abilities WHERE channel_id=%s ORDER BY model",(cid,))
print(json.dumps({"channel_id":cid,"abilities":[r["model"] for r in cur.fetchall()]},ensure_ascii=False))
conn.close()
