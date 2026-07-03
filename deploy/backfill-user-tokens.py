#!/usr/bin/env python3
"""Create default gateway tokens for users who registered without GENERATE_DEFAULT_TOKEN."""
from __future__ import annotations

import os
import secrets
import time

import pymysql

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
    now = int(time.time())
    with conn.cursor() as cur:
        cur.execute(
            """
            SELECT u.id, u.username
            FROM users u
            LEFT JOIN tokens t ON t.user_id = u.id
            WHERE t.id IS NULL AND u.deleted_at IS NULL
            ORDER BY u.id
            """
        )
        rows = cur.fetchall()
        created = 0
        for user_id, username in rows:
            key = secrets.token_hex(16)
            name = f"{username}的初始令牌"
            cur.execute(
                """
                INSERT INTO tokens
                  (user_id, `key`, name, status, created_time, accessed_time,
                   expired_time, remain_quota, unlimited_quota, model_limits_enabled)
                VALUES (%s, %s, %s, 1, %s, %s, -1, 0, 1, 0)
                """,
                (user_id, key, name, now, now),
            )
            created += 1
        conn.commit()
        print(f"==> Backfilled {created} default token(s) for users without any token")
finally:
    conn.close()
