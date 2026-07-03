#!/usr/bin/env python3
"""Migrate New API SQLite -> MySQL (one-api / new-api schema)."""
from __future__ import annotations

import json
import os
import sqlite3
import sys

try:
    import pymysql
except ImportError:
    import subprocess

    subprocess.check_call([sys.executable, "-m", "pip", "install", "-q", "pymysql"])
    import pymysql

SQLITE = os.environ.get("SQLITE_PATH", "/opt/spartdata-newapi/data/one-api.db")
MYSQL_HOST = os.environ.get("MYSQL_HOST", "127.0.0.1")
MYSQL_PORT = int(os.environ.get("MYSQL_PORT", "3306"))
MYSQL_USER = os.environ.get("MYSQL_USER", "spartapi")
MYSQL_PASS = os.environ.get("MYSQL_PASSWORD", "")
MYSQL_DB = os.environ.get("MYSQL_DATABASE", "spartdata_newapi")

SKIP_TABLES = {"sqlite_sequence"}


def sqlite_tables(conn: sqlite3.Connection) -> list[str]:
    rows = conn.execute(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'"
    ).fetchall()
    return [r[0] for r in rows if r[0] not in SKIP_TABLES]


def main() -> int:
    if not os.path.isfile(SQLITE):
        print(f"ERROR: missing {SQLITE}", file=sys.stderr)
        return 1
    if not MYSQL_PASS:
        print("ERROR: set MYSQL_PASSWORD", file=sys.stderr)
        return 1

    src = sqlite3.connect(SQLITE)
    src.row_factory = sqlite3.Row

    dst = pymysql.connect(
        host=MYSQL_HOST,
        port=MYSQL_PORT,
        user=MYSQL_USER,
        password=MYSQL_PASS,
        database=MYSQL_DB,
        charset="utf8mb4",
        autocommit=False,
    )

    tables = sqlite_tables(src)
    print(f"Migrating {len(tables)} tables from SQLite -> MySQL")

    with dst.cursor() as cur:
        cur.execute("SET FOREIGN_KEY_CHECKS=0")
        for table in tables:
            cols = [r[1] for r in src.execute(f"PRAGMA table_info({table})").fetchall()]
            if not cols:
                continue
            col_list = ", ".join(f"`{c}`" for c in cols)
            placeholders = ", ".join(["%s"] * len(cols))
            cur.execute(f"DELETE FROM `{table}`")
            rows = src.execute(f"SELECT * FROM `{table}`").fetchall()
            if not rows:
                print(f"  {table}: 0 rows")
                continue
            batch = []
            for row in rows:
                batch.append(tuple(row[c] for c in cols))
            sql = f"INSERT INTO `{table}` ({col_list}) VALUES ({placeholders})"
            cur.executemany(sql, batch)
            print(f"  {table}: {len(batch)} rows")
        cur.execute("SET FOREIGN_KEY_CHECKS=1")
    dst.commit()
    dst.close()
    src.close()
    print("==> Migration complete")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
