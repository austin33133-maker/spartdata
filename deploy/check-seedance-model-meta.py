#!/usr/bin/env python3
import json, os, pymysql
for line in open("/opt/spartdata-newapi/.env.mysql"):
    line=line.strip()
    if line and "=" in line and not line.startswith("#"):
        k,v=line.split("=",1); os.environ.setdefault(k,v)
conn=pymysql.connect(host=os.environ.get("MYSQL_HOST","127.0.0.1"),port=int(os.environ.get("MYSQL_PORT","3307")),user=os.environ["MYSQL_USER"],password=os.environ["MYSQL_PASSWORD"],database=os.environ["MYSQL_DATABASE"],charset="utf8mb4",cursorclass=pymysql.cursors.DictCursor)
cur=conn.cursor()
out={}
cur.execute("SELECT a.model,a.channel_id,a.enabled,c.name,c.status FROM abilities a JOIN channels c ON c.id=a.channel_id WHERE a.model LIKE '%seedance%' ORDER BY a.model")
out["abilities"]=cur.fetchall()
cur.execute("SELECT model_name,description,vendor_id,endpoints,status FROM models WHERE model_name LIKE '%seedance%'")
out["models_meta"]=cur.fetchall()
cur.execute("SHOW TABLES LIKE 'options'")
if cur.fetchone():
    cur.execute("SELECT `key`, LEFT(`value`,200) v FROM options WHERE `key` LIKE '%Model%ratio%' OR `key` LIKE '%seedance%' LIMIT 10")
    out["options"]=cur.fetchall()
cur.execute("SHOW TABLES LIKE 'model_meta'")
if cur.fetchone():
    cur.execute("SELECT * FROM model_meta WHERE model_name LIKE '%seedance%' LIMIT 5")
    out["model_meta"]=cur.fetchall()
print(json.dumps(out, ensure_ascii=False, default=str, indent=2))
conn.close()
