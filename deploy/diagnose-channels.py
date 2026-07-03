#!/usr/bin/env python3
"""Diagnose New API channels — keys, types, balances, test hints."""
from __future__ import annotations

import json
import os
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

TYPE_NAMES = {
    1: "OpenAI",
    17: "Ali/DashScope",
    43: "DeepSeek",
    50: "Kling",
    54: "Doubao/Seedance",
    20: "OpenRouter?",
}

def mask_key(k: str | None) -> str:
    if not k:
        return "(empty)"
    k = k.strip()
    if len(k) <= 8:
        return f"len={len(k)} ***"
    return f"len={len(k)} {k[:4]}...{k[-4:]}"


rows = []
with conn.cursor() as cur:
    cur.execute(
        "SELECT id, name, type, status, base_url, priority, weight, "
        "response_time, balance, used_quota, models, "
        "LENGTH(`key`) AS key_len, `key` "
        "FROM channels ORDER BY id"
    )
    for r in cur.fetchall():
        key = r.pop("key", "") or ""
        r["key_preview"] = mask_key(key)
        r["key_format_ok"] = bool(key.strip())
        if r["type"] == 50 and key and "," not in key:
            r["kling_hint"] = "Kling needs access_key,secret_key (comma-separated)"
        if r["type"] == 54 and not key.startswith("sk-"):
            r["seedance_hint"] = "Ark usually uses sk-... API key"
        r["type_name"] = TYPE_NAMES.get(r["type"], f"type-{r['type']}")
        models = (r.get("models") or "")[:80]
        r["models_preview"] = models
        rows.append(r)
conn.close()

print("=== channels ===")
print(json.dumps(rows, ensure_ascii=False, indent=2, default=str))

# Quick upstream probes (no secrets printed)
print("\n=== upstream reachability (no auth) ===")
probes = [
    ("DeepSeek", "https://api.deepseek.com/models"),
    ("DashScope", "https://dashscope.aliyuncs.com/compatible-mode/v1/models"),
    ("OpenRouter", "https://openrouter.ai/api/v1/models"),
]
for name, url in probes:
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "spart-diagnose/1"})
        with urllib.request.urlopen(req, timeout=8) as resp:
            print(f"  {name}: HTTP {resp.status}")
    except Exception as e:
        print(f"  {name}: FAIL {e}")
