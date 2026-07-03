#!/usr/bin/env python3
"""Fix channel base_url whitespace and path duplication."""
from __future__ import annotations

import json
import os
import re
import urllib.error
import urllib.request

import pymysql

CHANNEL_ID = 3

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
    cur.execute("SELECT id, name, base_url, `key` FROM channels WHERE id=%s", (CHANNEL_ID,))
    ch = cur.fetchone()
    old_base = ch["base_url"] or ""
    key = (ch["key"] or "").strip()

    base = old_base.strip()
    base = re.sub(r"/compatible-mode/v1/?$", "", base.rstrip("/"))

    cur.execute(
        "UPDATE channels SET base_url=%s, `key`=%s WHERE id=%s",
        (base, key, CHANNEL_ID),
    )
    conn.commit()

url = f"{base}/compatible-mode/v1/chat/completions"
payload = json.dumps(
    {"model": "qwen-max", "messages": [{"role": "user", "content": "ping"}], "max_tokens": 3}
).encode()
req = urllib.request.Request(
    url,
    data=payload,
    headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
    method="POST",
)
probe = {"old_base_url": repr(old_base), "new_base_url": base, "probe_url": url}
try:
    with urllib.request.urlopen(req, timeout=20) as resp:
        probe["ok"] = True
        probe["http"] = resp.status
except urllib.error.HTTPError as e:
    probe["ok"] = False
    probe["http"] = e.code
    probe["error"] = e.read(300).decode("utf-8", errors="replace")[:200]
except Exception as e:
    probe["ok"] = False
    probe["error"] = str(e)

conn.close()
print(json.dumps(probe, ensure_ascii=False, indent=2))
