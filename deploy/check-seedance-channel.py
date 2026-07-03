#!/usr/bin/env python3
import json, os, pymysql
for line in open("/opt/spartdata-newapi/.env.mysql"):
    line=line.strip()
    if line and "=" in line and not line.startswith("#"):
        k,v=line.split("=",1); os.environ.setdefault(k,v)
conn=pymysql.connect(host=os.environ.get("MYSQL_HOST","127.0.0.1"),port=int(os.environ.get("MYSQL_PORT","3307")),user=os.environ["MYSQL_USER"],password=os.environ["MYSQL_PASSWORD"],database=os.environ["MYSQL_DATABASE"],charset="utf8mb4",cursorclass=pymysql.cursors.DictCursor)
cur=conn.cursor()
cur.execute("SELECT id,name,base_url,models,model_mapping,status,LENGTH(`key`) kl FROM channels WHERE id=5")
row=cur.fetchone()
cur.execute("SELECT model FROM abilities WHERE channel_id=5 AND `group`='default' ORDER BY model")
abilities=[r["model"] for r in cur.fetchall()]
row["abilities"]=abilities
print(json.dumps(row, ensure_ascii=False, indent=2))
conn.close()
