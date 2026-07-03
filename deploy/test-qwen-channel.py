#!/usr/bin/env python3
"""Full Qwen channel test: models + chat completion."""
from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.request

import pymysql

for line in open("/opt/spartdata-newapi/.env.mysql", encoding="utf-8"):
    line = line.strip()
    if line and "=" in line and not line.startswith("#"):
        k, v = line.split("=", 1)
        os.environ.setdefault(k, v)

conn = pymysql.connect(
    host=os.environ.get("MYSQL_HOST", "127.0.0.1"),
    port=int(os.environ.get("MYSQL_PORT", "3307")),
    user=os.environ["MYSQL_USER"],
    password=os.environ["MYSQL_PASSWORD"],
    database=os.environ["MYSQL_DATABASE"],
    charset="utf8mb4",
    cursorclass=pymysql.cursors.DictCursor,
)

with conn.cursor() as cur:
    cur.execute("SELECT id, name, base_url, LENGTH(`key`) key_len, LEFT(`key`,12) key_prefix FROM channels WHERE id=3")
    ch = cur.fetchone()
conn.close()

key_file = sys.argv[1] if len(sys.argv) > 1 else ""
if key_file:
    key = open(key_file, encoding="utf-8").read().strip()
else:
    key = ""

bases = [
    ch["base_url"].rstrip("/"),
    "https://dashscope.aliyuncs.com/compatible-mode/v1",
    "https://ws-rhsvklrt6xdpmigs.cn-beijing.maas.aliyuncs.com/compatible-mode/v1",
]
bases = list(dict.fromkeys(bases))

def post_json(url: str, payload: dict, headers: dict) -> dict:
    data = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(url, data=data, headers={**headers, "Content-Type": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return {"ok": True, "http": resp.status, "body": json.loads(resp.read().decode())}
    except urllib.error.HTTPError as e:
        return {"ok": False, "http": e.code, "body": e.read(500).decode("utf-8", errors="replace")[:400]}

out = {"channel": ch, "tests": []}
for base in bases:
    row = {"base_url": base}
    if key:
        row["models"] = post_json(f"{base}/models", {}, {"Authorization": f"Bearer {key}"}) if False else None
        req = urllib.request.Request(f"{base}/models", headers={"Authorization": f"Bearer {key}"})
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                row["models_ok"] = resp.status
        except urllib.error.HTTPError as e:
            row["models_ok"] = e.code
            row["models_err"] = e.read(200).decode()[:200]
        row["chat"] = post_json(
            f"{base}/chat/completions",
            {"model": "qwen-max", "messages": [{"role": "user", "content": "hi"}], "max_tokens": 5},
            {"Authorization": f"Bearer {key}"},
        )
    out["tests"].append(row)

print(json.dumps(out, ensure_ascii=False, indent=2))
