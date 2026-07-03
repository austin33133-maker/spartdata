#!/usr/bin/env python3
"""Verify Seedance model_mapping + gateway model list."""
import json, os, pymysql, urllib.request, urllib.error

for line in open("/opt/spartdata-newapi/.env.mysql"):
    line=line.strip()
    if line and "=" in line and not line.startswith("#"):
        k,v=line.split("=",1); os.environ.setdefault(k,v)

conn=pymysql.connect(host=os.environ.get("MYSQL_HOST","127.0.0.1"),port=int(os.environ.get("MYSQL_PORT","3307")),user=os.environ["MYSQL_USER"],password=os.environ["MYSQL_PASSWORD"],database=os.environ["MYSQL_DATABASE"],charset="utf8mb4",cursorclass=pymysql.cursors.DictCursor)
cur=conn.cursor()
cur.execute("SELECT id,name,models,model_mapping,LENGTH(`key`) kl FROM channels WHERE id=5")
ch=cur.fetchone()
cur.execute("SELECT model FROM abilities WHERE channel_id=5 AND `group`='default' ORDER BY model")
ch["abilities"]=[r["model"] for r in cur.fetchall()]
conn.close()

# public models endpoint (no auth needed usually)
models_url="http://127.0.0.1:3000/api/models"
try:
    with urllib.request.urlopen(models_url, timeout=10) as resp:
        data=json.loads(resp.read().decode())
        ids=[m.get("id") for m in data.get("data", data if isinstance(data, list) else [])]
        if isinstance(data, dict) and "data" in data:
            ids=[m.get("id") for m in data["data"]]
        ch["public_models_seedance"]=[i for i in ids if i and "seedance" in i.lower()]
except Exception as e:
    ch["public_models_error"]=str(e)

print(json.dumps(ch, ensure_ascii=False, indent=2))
