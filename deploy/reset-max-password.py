#!/usr/bin/env python3
"""One-shot: reset max-1688@outlook.com to Coconut1985$"""
from __future__ import annotations

import os
import sys
import time

import bcrypt
import pymysql

EMAIL = "max-1688@outlook.com"
PASSWORD = "Coconut1985$"


def load_env() -> None:
    env_file = "/opt/spartdata-newapi/.env.mysql"
    for line in open(env_file, encoding="utf-8"):
        line = line.strip()
        if line and "=" in line and not line.startswith("#"):
            k, v = line.split("=", 1)
            os.environ.setdefault(k, v)


def main() -> int:
    load_env()
    pw_hash = bcrypt.hashpw(PASSWORD.encode(), bcrypt.gensalt(rounds=10)).decode()
    conn = pymysql.connect(
        host=os.environ.get("MYSQL_HOST", "127.0.0.1"),
        port=int(os.environ.get("MYSQL_PORT", "3307")),
        user=os.environ["MYSQL_USER"],
        password=os.environ["MYSQL_PASSWORD"],
        database=os.environ["MYSQL_DATABASE"],
        charset="utf8mb4",
        autocommit=True,
    )
    with conn.cursor() as cur:
        cur.execute(
            "UPDATE users SET password=%s, status=1, deleted_at=NULL WHERE email=%s OR username=%s",
            (pw_hash, EMAIL, EMAIL),
        )
        print(f"Reset {EMAIL} password OK (rows={cur.rowcount})")
    conn.close()

    import json
    import subprocess

    body = json.dumps({"username": EMAIL, "password": PASSWORD})
    out = subprocess.run(
        [
            "curl",
            "-s",
            "-X",
            "POST",
            "http://127.0.0.1:3000/api/user/login",
            "-H",
            "Content-Type: application/json",
            "-d",
            body,
        ],
        capture_output=True,
        text=True,
        check=False,
    )
    print("Login test:", out.stdout[:120])
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
