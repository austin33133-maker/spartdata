#!/usr/bin/env python3
"""Set New API QuotaForNewUser (LibLib-style default: 0 — daily login check-in only)."""
from __future__ import annotations

import os
import sys

import pymysql

NEW_USER_QUOTA = int(os.environ.get("NEW_USER_QUOTA", "0"))


def load_env() -> None:
    env_file = "/opt/spartdata-newapi/.env.mysql"
    if not os.path.isfile(env_file):
        raise SystemExit(f"Missing {env_file}")
    for line in open(env_file, encoding="utf-8"):
        line = line.strip()
        if line and "=" in line and not line.startswith("#"):
            k, v = line.split("=", 1)
            os.environ.setdefault(k, v)


def main() -> int:
    dry_run = "--dry-run" in sys.argv
    quota = NEW_USER_QUOTA
    if len(sys.argv) > 1 and sys.argv[1].isdigit():
        quota = int(sys.argv[1])

    load_env()
    conn = pymysql.connect(
        host=os.environ.get("MYSQL_HOST", "127.0.0.1"),
        port=int(os.environ.get("MYSQL_PORT", "3307")),
        user=os.environ["MYSQL_USER"],
        password=os.environ["MYSQL_PASSWORD"],
        database=os.environ["MYSQL_DATABASE"],
        charset="utf8mb4",
        autocommit=False,
    )
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT value FROM options WHERE `key`='QuotaForNewUser'")
            row = cur.fetchone()
            before = row[0] if row else None
            print(f"==> QuotaForNewUser before: {before}")
            print(f"==> QuotaForNewUser after:  {quota}")
            if dry_run:
                return 0
            cur.execute(
                "INSERT INTO options (`key`, value) VALUES ('QuotaForNewUser', %s) "
                "ON DUPLICATE KEY UPDATE value = VALUES(value)",
                (str(quota),),
            )
            conn.commit()
            print("==> Updated. New signups receive", quota, "pt.")
    finally:
        conn.close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
