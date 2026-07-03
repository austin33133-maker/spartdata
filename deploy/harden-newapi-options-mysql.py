#!/usr/bin/env python3
"""Upsert New API options in MySQL."""
from __future__ import annotations

import os
import sys

import pymysql

pairs = [
    ("QuotaForNewUser", "0"),
    ("RegisterEnabled", "true"),
    ("EmailVerificationEnabled", "false"),
]
if len(sys.argv) > 1 and sys.argv[1] == "--show":
    pairs = []

env_file = "/opt/spartdata-newapi/.env.mysql"
if os.path.isfile(env_file):
    for line in open(env_file, encoding="utf-8"):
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
)
try:
    with conn.cursor() as cur:
        for key, val in pairs:
            cur.execute(
                "INSERT INTO options (`key`, value) VALUES (%s, %s) "
                "ON DUPLICATE KEY UPDATE value = VALUES(value)",
                (key, val),
            )
        conn.commit()
        if pairs:
            print("==> Updated:", ", ".join(k for k, _ in pairs))
        cur.execute(
            "SELECT `key`, value FROM options WHERE `key` LIKE '%Quota%' OR `key` LIKE '%Register%'"
        )
        for row in cur.fetchall():
            print(f"  {row[0]}={row[1]}")
finally:
    conn.close()
