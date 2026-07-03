#!/usr/bin/env python3
import json, os, pymysql
for line in open("/opt/spartdata-newapi/.env.mysql"):
    line=line.strip()
    if line and "=" in line and not line.startswith("#"):
        k,v=line.split("=",1); os.environ.setdefault(k,v)
conn=pymysql.connect(host=os.environ.get("MYSQL_HOST","127.0.0.1"),port=int(os.environ.get("MYSQL_PORT","3307")),user=os.environ["MYSQL_USER"],password=os.environ["MYSQL_PASSWORD"],database=os.environ["MYSQL_DATABASE"],charset="utf8mb4",cursorclass=pymysql.cursors.DictCursor)
cur=conn.cursor()
out={}
for t in ["vendors","models","abilities"]:
    cur.execute(f"SELECT COUNT(*) c FROM `{t}`")
    out[f"{t}_count"]=cur.fetchone()["c"]
cur.execute("SELECT id,name FROM vendors ORDER BY id")
out["vendors"]=cur.fetchall()
cur.execute("SELECT model FROM abilities WHERE model LIKE '%seedance%' OR model LIKE '%kling%'")
out["abilities_video"]=cur.fetchall()
cur.execute("SELECT model_name,endpoints,vendor_id,tags FROM models LIMIT 5")
out["models_sample"]=cur.fetchall()
print(json.dumps(out, ensure_ascii=False, default=str, indent=2))
conn.close()
