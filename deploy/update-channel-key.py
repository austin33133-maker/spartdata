#!/usr/bin/env python3
"""Update a New API channel key and optionally probe upstream."""
from __future__ import annotations

import json
import os
import re
import sys
import urllib.error
import urllib.request

import pymysql

CHANNEL_ID = int(sys.argv[1]) if len(sys.argv) > 1 else 0
NEW_BASE = ""
if len(sys.argv) > 2 and sys.argv[2] == "--file":
    NEW_KEY = open(sys.argv[3], encoding="utf-8").read().strip()
    NEW_BASE = sys.argv[4].strip() if len(sys.argv) > 4 else ""
elif len(sys.argv) > 2:
    NEW_KEY = sys.argv[2]
    NEW_BASE = sys.argv[3].strip() if len(sys.argv) > 3 else ""
else:
    NEW_KEY = ""
if not CHANNEL_ID or not NEW_KEY:
    print("usage: update-channel-key.py <channel_id> <key> [base_url]", file=sys.stderr)
    print("   or: update-channel-key.py <channel_id> --file <path> [base_url]", file=sys.stderr)
    sys.exit(1)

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
    cur.execute("SELECT id, name, type, base_url FROM channels WHERE id=%s", (CHANNEL_ID,))
    ch = cur.fetchone()
    if not ch:
        print(json.dumps({"ok": False, "error": "channel not found"}))
        sys.exit(1)
    cur.execute("UPDATE channels SET `key`=%s WHERE id=%s", (NEW_KEY.strip(), CHANNEL_ID))
    if NEW_BASE:
        NEW_BASE = NEW_BASE.strip()
        NEW_BASE = re.sub(r"/compatible-mode/v1/?$", "", NEW_BASE.rstrip("/"))
        cur.execute("UPDATE channels SET base_url=%s WHERE id=%s", (NEW_BASE, CHANNEL_ID))
        ch["base_url"] = NEW_BASE.rstrip("/")
    conn.commit()

base = (ch["base_url"] or "").rstrip("/")
url = f"{base}/models"
req = urllib.request.Request(
    url,
    headers={"Authorization": f"Bearer {NEW_KEY.strip()}"},
    method="GET",
)
probe = {"channel_id": CHANNEL_ID, "name": ch["name"], "probe_url": url}
try:
    with urllib.request.urlopen(req, timeout=15) as resp:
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
print(json.dumps({"updated": True, "probe": probe}, ensure_ascii=False))
