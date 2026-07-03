#!/usr/bin/env python3
import glob, json, os, pymysql
for line in open("/opt/spartdata-newapi/.env.mysql"):
    line=line.strip()
    if line and "=" in line and not line.startswith("#"):
        k,v=line.split("=",1); os.environ.setdefault(k,v)
conn=pymysql.connect(host=os.environ.get("MYSQL_HOST","127.0.0.1"),port=int(os.environ.get("MYSQL_PORT","3307")),user=os.environ["MYSQL_USER"],password=os.environ["MYSQL_PASSWORD"],database=os.environ["MYSQL_DATABASE"],charset="utf8mb4",cursorclass=pymysql.cursors.DictCursor)
cur=conn.cursor()
cur.execute("SELECT id,name,LENGTH(`key`) kl, LEFT(`key`,12) prefix, RIGHT(`key`,4) suffix, models, model_mapping FROM channels WHERE id=5")
ch=cur.fetchone()
conn.close()
env_hits=[]
for path in glob.glob("/opt/spartdata-newapi/*") + glob.glob("/opt/spartdata-web/.env*"):
    try:
        text=open(path,encoding="utf-8",errors="ignore").read()
    except Exception:
        continue
    if "SEEDANCE" in text or "ark-" in text:
        env_hits.append(path)
print(json.dumps({"channel":ch,"env_files_with_ark":env_hits},ensure_ascii=False))
