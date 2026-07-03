#!/usr/bin/env python3
"""Update Seedance channel key and probe Ark endpoints."""
from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.request

import pymysql

CHANNEL_ID = 5
BASE = "https://ark.cn-beijing.volces.com"
MODELS = "doubao-seedance-2-0-260128,doubao-seedance-2-0-fast-260128"
MAPPING = json.dumps(
    {"seedance-2": "doubao-seedance-2-0-260128", "seedance-2-fast": "doubao-seedance-2-0-fast-260128"},
    ensure_ascii=False,
)

for line in open("/opt/spartdata-newapi/.env.mysql", encoding="utf-8"):
    line = line.strip()
    if line and "=" in line and not line.startswith("#"):
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip())

key = open(sys.argv[1], encoding="utf-8").read().strip() if len(sys.argv) > 1 else ""
if not key:
    print("usage: test-seedance-key.py <keyfile>", file=sys.stderr)
    raise SystemExit(1)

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
    cur.execute(
        "UPDATE channels SET `key`=%s, base_url=%s, models=%s, model_mapping=%s, status=1 WHERE id=%s",
        (key, BASE, MODELS, MAPPING, CHANNEL_ID),
    )
    conn.commit()
conn.close()


def get(path: str) -> dict:
    url = BASE + path
    req = urllib.request.Request(url, headers={"Authorization": f"Bearer {key}"}, method="GET")
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            body = resp.read(500).decode("utf-8", errors="replace")
            return {"ok": True, "http": resp.status, "body": body[:200]}
    except urllib.error.HTTPError as e:
        return {"ok": False, "http": e.code, "error": e.read(400).decode("utf-8", errors="replace")[:300]}


results = {
    "updated": True,
    "channel_id": CHANNEL_ID,
    "models_api_v3": get("/api/v3/models"),
    "models_wrong_path": get("/models"),
}
print(json.dumps(results, ensure_ascii=False, indent=2))
