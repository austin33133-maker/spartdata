#!/usr/bin/env python3
import json, os, urllib.error, urllib.request, pymysql
for line in open("/opt/spartdata-newapi/.env.mysql"):
    line=line.strip()
    if line and "=" in line and not line.startswith("#"):
        k,v=line.split("=",1); os.environ.setdefault(k,v)
conn=pymysql.connect(host=os.environ.get("MYSQL_HOST","127.0.0.1"),port=int(os.environ.get("MYSQL_PORT","3307")),user=os.environ["MYSQL_USER"],password=os.environ["MYSQL_PASSWORD"],database=os.environ["MYSQL_DATABASE"],charset="utf8mb4",cursorclass=pymysql.cursors.DictCursor)
cur=conn.cursor()
cur.execute("SELECT `key` FROM tokens WHERE status=1 ORDER BY id DESC LIMIT 1")
tok=cur.fetchone()["key"]
cur.execute("SELECT id,name,base_url,LENGTH(`key`) kl FROM channels WHERE id IN (2,3)")
channels=cur.fetchall()
conn.close()

def chat(model):
    body=json.dumps({"model":model,"messages":[{"role":"user","content":"你好"}],"max_tokens":20}).encode()
    req=urllib.request.Request("http://127.0.0.1:3000/v1/chat/completions",data=body,headers={"Authorization":f"Bearer {tok}","Content-Type":"application/json"},method="POST")
    try:
        with urllib.request.urlopen(req,timeout=45) as resp:
            data=json.loads(resp.read().decode())
            content=data.get("choices",[{}])[0].get("message",{}).get("content","")
            return {"ok":True,"status":resp.status,"content":content[:100],"model":model}
    except urllib.error.HTTPError as e:
        raw=e.read(600).decode("utf-8",errors="replace")
        return {"ok":False,"status":e.code,"model":model,"error":raw[:400]}

print(json.dumps({"channels":channels,"tests":[chat(m) for m in ["qwen-max","deepseek-chat","doubao-pro-32k","gpt-4o"]]},ensure_ascii=False,indent=2))
