#!/usr/bin/env python3
"""Enable New API daily check-in: fixed 20 pt/day (min=max=20)."""
from __future__ import annotations

import os
import sys

import pymysql

DEFAULT_QUOTA = int(os.environ.get("DAILY_CHECKIN_QUOTA", "20"))


def load_env() -> None:
    env_file = "/opt/spartdata-newapi/.env.mysql"
    if not os.path.isfile(env_file):
        raise SystemExit(f"Missing {env_file}")
    for line in open(env_file, encoding="utf-8"):
        line = line.strip()
        if line and "=" in line and not line.startswith("#"):
            k, v = line.split("=", 1)
            os.environ.setdefault(k, v)


def upsert(cur, key: str, val: str, dry_run: bool) -> None:
    print(f"  {key}={val}")
    if dry_run:
        return
    cur.execute(
        "INSERT INTO options (`key`, value) VALUES (%s, %s) "
        "ON DUPLICATE KEY UPDATE value = VALUES(value)",
        (key, val),
    )


def main() -> int:
    dry_run = "--dry-run" in sys.argv
    quota = DEFAULT_QUOTA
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
            print(f"==> Enabling check-in: {quota} pt/day (fixed min=max)")
            upsert(cur, "checkin_setting.enabled", "true", dry_run)
            upsert(cur, "checkin_setting.min_quota", str(quota), dry_run)
            upsert(cur, "checkin_setting.max_quota", str(quota), dry_run)
            if not dry_run:
                conn.commit()
            cur.execute(
                "SELECT `key`, value FROM options WHERE `key` LIKE 'checkin_setting.%' ORDER BY `key`"
            )
            print("==> Current checkin options:")
            for row in cur.fetchall():
                print(f"    {row[0]}={row[1]}")
    finally:
        conn.close()

    if not dry_run:
        print("==> Restart spartdata-newapi to reload settings.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
