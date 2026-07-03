#!/usr/bin/env python3
"""Inspect New API channels/models for showcase generation."""
from __future__ import annotations

import json
import os

import pymysql

for path in ("/opt/spartdata-newapi/.env.mysql",):
    if os.path.isfile(path):
        for line in open(path, encoding="utf-8"):
            line = line.strip()
            if line and "=" in line and not line.startswith("#"):
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip())

conn = pymysql.connect(
    host=os.environ.get("MYSQL_HOST", "127.0.0.1"),
    port=int(os.environ.get("MYSQL_PORT", "3307")),
    user=os.environ["MYSQL_USER"],
    password=os.environ["MYSQL_PASSWORD"],
    database=os.environ["MYSQL_DATABASE"],
    charset="utf8mb4",
    cursorclass=pymysql.cursors.DictCursor,
)
try:
    with conn.cursor() as cur:
        cur.execute("SHOW TABLES")
        tables = [list(r.values())[0] for r in cur.fetchall()]
        cur.execute("SELECT * FROM channels LIMIT 5")
        channels = cur.fetchall()
        cur.execute(
            "SELECT model, channel_id, enabled FROM abilities "
            "WHERE model LIKE '%flux%' OR model LIKE '%dall%' OR model LIKE '%image%' "
            "LIMIT 30"
        )
        image_abilities = cur.fetchall()
        cur.execute("SELECT * FROM models LIMIT 30")
        model_rows = cur.fetchall()
        options = []
        if "options" in tables:
            cur.execute("SELECT `key`, LEFT(value, 80) AS value FROM options LIMIT 20")
            options = cur.fetchall()
    for ch in channels:
        if "key" in ch and ch["key"]:
            ch["key"] = "***redacted***"
    print(
        json.dumps(
            {
                "tables": tables,
                "channels": channels,
                "image_abilities": image_abilities,
                "model_rows": model_rows,
                "options": options,
            },
            default=str,
            indent=2,
        )
    )
finally:
    conn.close()
