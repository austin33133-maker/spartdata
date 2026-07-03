#!/usr/bin/env python3
"""Grant test quota to admin accounts (MySQL)."""
from __future__ import annotations

import os
import sys

import pymysql

QUOTA = int(os.environ.get("ADMIN_QUOTA", "50000000"))  # ~100 USD display at default rates
USERNAMES = [
    "max-1688@outlook.com",
    "spartdata@sohu.com",
    "spartdata-boss",
    "max-1688",
]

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
        for name in USERNAMES:
            cur.execute(
                "UPDATE users SET quota = %s WHERE username = %s",
                (QUOTA, name),
            )
            print(f"  {name}: quota -> {QUOTA} (rows {cur.rowcount})")
        conn.commit()
        cur.execute(
            "SELECT username, quota, role FROM users WHERE username IN (%s, %s)",
            tuple(USERNAMES),
        )
        for row in cur.fetchall():
            print(f"  verify {row[0]} quota={row[1]} role={row[2]}")
finally:
    conn.close()
