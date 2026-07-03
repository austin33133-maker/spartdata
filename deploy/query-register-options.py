#!/usr/bin/env python3
import os
import pymysql

env_file = "/opt/spartdata-newapi/.env.mysql"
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
        cur.execute("SELECT COUNT(*) FROM users WHERE deleted_at IS NULL")
        print(f"user_count={cur.fetchone()[0]}")
        cur.execute(
            "SELECT `key`, value FROM options WHERE `key` IN "
            "('RegisterEnabled','EmailVerificationEnabled','QuotaForNewUser','PasswordRegisterEnabled')"
        )
        for k, v in cur.fetchall():
            print(f"{k}={v}")
finally:
    conn.close()
