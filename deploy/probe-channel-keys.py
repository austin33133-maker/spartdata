#!/usr/bin/env python3
"""Probe upstream APIs with channel keys (redacted output)."""
from __future__ import annotations

import json
import os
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


def probe(name: str, url: str, headers: dict) -> None:
    req = urllib.request.Request(url, headers=headers, method="GET")
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            body = resp.read(400).decode("utf-8", errors="replace")
            print(f"OK  {name}: HTTP {resp.status} {body[:120]}")
    except urllib.error.HTTPError as e:
        body = e.read(300).decode("utf-8", errors="replace")
        print(f"ERR {name}: HTTP {e.code} {body[:180]}")
    except Exception as e:
        print(f"ERR {name}: {e}")


with conn.cursor() as cur:
    cur.execute("SELECT id, name, type, base_url, `key` FROM channels ORDER BY id")
    channels = cur.fetchall()
conn.close()

for ch in channels:
    cid = ch["id"]
    name = ch["name"]
    key = (ch["key"] or "").strip()
    base = (ch["base_url"] or "").rstrip("/")
    t = ch["type"]

    print(f"\n--- id={cid} {name} type={t} ---")

    if t == 1:  # OpenRouter as OpenAI
        probe(
            name,
            f"{base}/v1/models",
            {"Authorization": f"Bearer {key}", "HTTP-Referer": "https://www.spartdata.com"},
        )
    elif t == 43:
        probe(name, f"{base}/models", {"Authorization": f"Bearer {key}"})
    elif t == 17:
        probe(
            name,
            f"{base}/models",
            {"Authorization": f"Bearer {key}"},
        )
    elif t == 50:
        if "," not in key:
            print(f"SKIP {name}: key not access,secret format (comma missing)")
        else:
            ak, sk = key.split(",", 1)
            # Kling balance/status endpoint varies; try models list style
            probe(
                name,
                f"{base}/v1/models",
                {"Authorization": f"Bearer {ak}"},
            )
    elif t == 54:
        probe(
            name,
            f"{base}/api/v3/models",
            {"Authorization": f"Bearer {key}"},
        )
