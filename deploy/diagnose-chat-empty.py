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
cur.execute("SELECT base_url,`key` FROM channels WHERE id=3")
ch=cur.fetchone()
conn.close()

def summarize(label, url, headers, body):
    req=urllib.request.Request(url,data=json.dumps(body).encode(),headers={**headers,"Content-Type":"application/json"},method="POST")
    try:
        with urllib.request.urlopen(req,timeout=45) as resp:
            data=json.loads(resp.read().decode())
            choice=data.get("choices",[{}])[0]
            msg=choice.get("message",{})
            return {
                "label": label,
                "http": resp.status,
                "content_len": len((msg.get("content") or data.get("text") or "")),
                "content_preview": (msg.get("content") or data.get("text") or "")[:80],
                "finish_reason": choice.get("finish_reason"),
                "error": data.get("error"),
                "keys": list(data.keys()),
            }
    except urllib.error.HTTPError as e:
        return {"label": label, "http": e.code, "error": e.read(300).decode()[:200]}

out=[
    summarize("gateway_qwen", "http://127.0.0.1:3000/v1/chat/completions", {"Authorization": f"Bearer {tok}"}, {"model":"qwen-max","messages":[{"role":"user","content":"你好"}],"max_tokens":50}),
    summarize("direct_qwen", ch["base_url"].rstrip("/")+"/compatible-mode/v1/chat/completions", {"Authorization": f"Bearer {ch['key'].strip()}"}, {"model":"qwen-max","messages":[{"role":"user","content":"你好"}],"max_tokens":50}),
    summarize("gateway_deepseek", "http://127.0.0.1:3000/v1/chat/completions", {"Authorization": f"Bearer {tok}"}, {"model":"deepseek-chat","messages":[{"role":"user","content":"hi"}],"max_tokens":20}),
]
print(json.dumps(out, ensure_ascii=False, indent=2))
