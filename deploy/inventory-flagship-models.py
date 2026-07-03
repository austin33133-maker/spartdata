#!/usr/bin/env python3
"""Inventory Spart flagship models vs channels and API keys."""
import json, os, pymysql

FLAGSHIP = {
    "chat": [
        "gpt-5.5", "gpt-5.4", "gpt-5.4-pro",
        "claude-opus-4-7", "claude-sonnet-4-6",
        "gemini-3.1-pro", "gemini-3-flash",
        "deepseek-v4-pro", "deepseek-v4-flash",
        "kimi-k2.6", "glm-5.1", "minimax-m2.7",
    ],
    "image": ["flux-2-pro", "gpt-image-1", "seedream-45", "qwen-image"],
    "video": ["seedance-2", "kling-3", "hailuo-2", "vidu-q2"],
}

for line in open("/opt/spartdata-newapi/.env.mysql"):
    line=line.strip()
    if line and "=" in line and not line.startswith("#"):
        k,v=line.split("=",1); os.environ.setdefault(k,v)

conn=pymysql.connect(host=os.environ.get("MYSQL_HOST","127.0.0.1"),port=int(os.environ.get("MYSQL_PORT","3307")),user=os.environ["MYSQL_USER"],password=os.environ["MYSQL_PASSWORD"],database=os.environ["MYSQL_DATABASE"],charset="utf8mb4",cursorclass=pymysql.cursors.DictCursor)
cur=conn.cursor()
cur.execute("SELECT id,name,status,LENGTH(`key`) kl, base_url FROM channels ORDER BY id")
channels=cur.fetchall()
cur.execute("SELECT DISTINCT model FROM abilities WHERE enabled=1 AND `group`='default' ORDER BY model")
abilities=[r["model"] for r in cur.fetchall()]
conn.close()

all_flagship = FLAGSHIP["chat"] + FLAGSHIP["image"] + FLAGSHIP["video"]
present = [m for m in all_flagship if m in abilities]
missing = [m for m in all_flagship if m not in abilities]

keys_needed = []
for ch in channels:
    if ch["status"] != 1:
        keys_needed.append({"channel": ch["name"], "status": "disabled", "has_key": bool(ch["kl"])})
    else:
        keys_needed.append({"channel": ch["name"], "status": "enabled", "has_key": bool(ch["kl"]), "key_len": ch["kl"]})

print(json.dumps({
    "flagship_total": len(all_flagship),
    "chat": len(FLAGSHIP["chat"]),
    "image": len(FLAGSHIP["image"]),
    "video": len(FLAGSHIP["video"]),
    "abilities_total": len(abilities),
    "flagship_present": len(present),
    "flagship_missing": missing,
    "flagship_present_list": present,
    "channels": keys_needed,
    "enabled_channels_with_key": sum(1 for k in keys_needed if k["status"]=="enabled" and k["has_key"]),
}, ensure_ascii=False, indent=2))
