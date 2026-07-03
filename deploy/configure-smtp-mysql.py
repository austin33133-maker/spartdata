#!/usr/bin/env python3
"""Configure New API SMTP + enable email verification for registration."""
from __future__ import annotations

import os
import sys

import pymysql

DEFAULT_PAIRS = [
    ("EmailVerificationEnabled", "true"),
    ("SMTPPort", "587"),
    ("SMTPSSLEnabled", "false"),
]

ENV_KEYS = [
    ("SMTPServer", "SMTP_SERVER"),
    ("SMTPPort", "SMTP_PORT"),
    ("SMTPAccount", "SMTP_ACCOUNT"),
    ("SMTPFrom", "SMTP_FROM"),
    ("SMTPToken", "SMTP_TOKEN"),
    ("SMTPSSLEnabled", "SMTP_SSL"),
]


def load_env() -> None:
    for path in (
        "/opt/spartdata-newapi/smtp.env",
        "/tmp/smtp.env",
        os.environ.get("SMTP_ENV_FILE", ""),
    ):
        if path and os.path.isfile(path):
            for line in open(path, encoding="utf-8"):
                line = line.strip()
                if line and "=" in line and not line.startswith("#"):
                    k, v = line.split("=", 1)
                    os.environ.setdefault(k.strip(), v.strip())
            break

    env_file = "/opt/spartdata-newapi/.env.mysql"
    if os.path.isfile(env_file):
        for line in open(env_file, encoding="utf-8"):
            line = line.strip()
            if line and "=" in line and not line.startswith("#"):
                k, v = line.split("=", 1)
                os.environ.setdefault(k, v)


def connect() -> pymysql.connections.Connection:
    return pymysql.connect(
        host=os.environ.get("MYSQL_HOST", "127.0.0.1"),
        port=int(os.environ.get("MYSQL_PORT", "3307")),
        user=os.environ["MYSQL_USER"],
        password=os.environ["MYSQL_PASSWORD"],
        database=os.environ["MYSQL_DATABASE"],
        charset="utf8mb4",
    )


def main() -> int:
    dry_run = "--dry-run" in sys.argv
    load_env()

    pairs = list(DEFAULT_PAIRS)
    for db_key, env_key in ENV_KEYS:
        val = os.environ.get(db_key) or os.environ.get(env_key, "")
        if val:
            pairs.append((db_key, val))

    if not any(k == "SMTPServer" for k, _ in pairs) or not any(k == "SMTPAccount" for k, _ in pairs):
        print("ERROR: Set SMTP in /opt/spartdata-newapi/smtp.env (see deploy/smtp.env.example)")
        return 1
    if not any(k == "SMTPToken" for k, _ in pairs):
        print("ERROR: Missing SMTPToken / SMTP app password")
        return 1

    print("==> Will upsert:")
    for k, v in pairs:
        shown = "***" if "Token" in k or "Password" in k else v
        print(f"  {k}={shown}")

    if dry_run:
        return 0

    conn = connect()
    try:
        with conn.cursor() as cur:
            for key, val in pairs:
                cur.execute(
                    "INSERT INTO options (`key`, value) VALUES (%s, %s) "
                    "ON DUPLICATE KEY UPDATE value = VALUES(value)",
                    (key, val),
                )
            conn.commit()
    finally:
        conn.close()

    print("==> Restarting new-api to reload SMTP settings...")
    os.system("sudo docker compose --env-file /opt/spartdata-newapi/.env.mysql -f /opt/spartdata-newapi/docker-compose.yml restart new-api")
    print("==> Email verification enabled. Test: register on https://www.spartdata.com")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
