#!/usr/bin/env python3
"""Set New API users.id to start from OFFSET (default 1_000_000).

Modes:
  --offset-only     Only ALTER TABLE users AUTO_INCREMENT (new signups only)
  (default)         Remap existing low ids + set AUTO_INCREMENT

  --dry-run         Print planned changes without writing
"""
from __future__ import annotations

import argparse
import os
import sys

import pymysql

DEFAULT_OFFSET = 1_000_000


def load_env() -> None:
    env_file = "/opt/spartdata-newapi/.env.mysql"
    if not os.path.isfile(env_file):
        raise SystemExit(f"Missing {env_file}")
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
        autocommit=False,
    )


def user_id_tables(cur) -> list[tuple[str, str]]:
    cur.execute(
        "SELECT TABLE_NAME, COLUMN_NAME FROM information_schema.COLUMNS "
        "WHERE TABLE_SCHEMA=DATABASE() AND COLUMN_NAME IN ('user_id', 'userId')"
    )
    return [(r[0], r[1]) for r in cur.fetchall()]


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--offset", type=int, default=DEFAULT_OFFSET)
    parser.add_argument("--offset-only", action="store_true")
    parser.add_argument("--dry-run", action="store_true")
    args = parser.parse_args()
    offset = args.offset

    load_env()
    conn = connect()
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT id, username FROM users ORDER BY id")
            users = cur.fetchall()
            print("==> Current users:")
            for uid, name in users:
                print(f"    id={uid} username={name}")

            cur.execute("SHOW TABLE STATUS LIKE 'users'")
            status = cur.fetchone()
            auto_inc = status[10] if status else None
            print(f"==> AUTO_INCREMENT before: {auto_inc}")

            if args.offset_only:
                target_auto = max(offset, (auto_inc or 1))
                if max((u[0] for u in users), default=0) >= offset:
                    target_auto = max(target_auto, max(u[0] for u in users) + 1)
                print(f"==> Would set AUTO_INCREMENT = {target_auto}")
                if not args.dry_run:
                    cur.execute(f"ALTER TABLE users AUTO_INCREMENT = {int(target_auto)}")
                    conn.commit()
                print("==> Done (new users only).")
                return 0

            low_users = [(uid, name) for uid, name in users if uid < offset]
            if not low_users:
                target_auto = max(offset, max((u[0] for u in users), default=0) + 1)
                print(f"==> All users already >= {offset}; set AUTO_INCREMENT = {target_auto}")
                if not args.dry_run:
                    cur.execute(f"ALTER TABLE users AUTO_INCREMENT = {int(target_auto)}")
                    conn.commit()
                return 0

            mapping = {
                old_id: offset + i for i, (old_id, _) in enumerate(low_users)
            }
            print("==> Remap plan:")
            for old_id, new_id in mapping.items():
                print(f"    {old_id} -> {new_id}")

            ref_tables = user_id_tables(cur)
            print(f"==> Tables with user_id ({len(ref_tables)}):")
            for table, col in ref_tables:
                print(f"    {table}.{col}")

            if args.dry_run:
                print("==> Dry run — no changes applied.")
                return 0

            cur.execute("SET FOREIGN_KEY_CHECKS=0")
            # Avoid collisions: move high first if any id in mapping values already exists
            existing_ids = {u[0] for u in users}
            for old_id, new_id in sorted(mapping.items(), key=lambda x: x[1], reverse=True):
                if new_id in existing_ids and new_id != old_id:
                    raise SystemExit(f"Collision: target id {new_id} already exists")

            for old_id, new_id in mapping.items():
                for table, col in ref_tables:
                    cur.execute(
                        f"UPDATE `{table}` SET `{col}` = %s WHERE `{col}` = %s",
                        (new_id, old_id),
                    )
                    if cur.rowcount:
                        print(f"    {table}.{col}: {cur.rowcount} rows {old_id}->{new_id}")
                cur.execute("UPDATE users SET id = %s WHERE id = %s", (new_id, old_id))
                print(f"    users.id: {old_id} -> {new_id}")

            next_auto = offset + len(low_users)
            cur.execute(f"ALTER TABLE users AUTO_INCREMENT = {int(next_auto)}")
            cur.execute("SET FOREIGN_KEY_CHECKS=1")
            conn.commit()

            cur.execute("SELECT id, username, role FROM users ORDER BY id")
            print("==> Users after:")
            for row in cur.fetchall():
                print(f"    id={row[0]} username={row[1]} role={row[2]}")
            cur.execute("SHOW TABLE STATUS LIKE 'users'")
            status = cur.fetchone()
            print(f"==> AUTO_INCREMENT after: {status[10]}")
            print("==> Users should log in again (session cookie references user id).")
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
