#!/usr/bin/env python3
"""Delete all non-admin users from New API MySQL (keeps role=100 admins)."""
from __future__ import annotations

import os
import sys

import pymysql

# Admin role in New API / one-api
ADMIN_ROLE = 100

RELATED_DELETE_STATEMENTS = [
    "DELETE FROM tokens WHERE user_id IN ({ids})",
    "DELETE FROM logs WHERE user_id IN ({ids})",
    "DELETE FROM top_ups WHERE user_id IN ({ids})",
    "DELETE FROM redemptions WHERE user_id IN ({ids})",
    "DELETE FROM tasks WHERE user_id IN ({ids})",
]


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


def list_users(cur) -> list[tuple]:
    cur.execute(
        """
        SELECT id, username, email, role, quota
        FROM users
        WHERE deleted_at IS NULL
        ORDER BY id
        """
    )
    return cur.fetchall()


def table_exists(cur, name: str) -> bool:
    cur.execute("SHOW TABLES LIKE %s", (name,))
    return cur.fetchone() is not None


def main() -> int:
    dry_run = "--dry-run" in sys.argv
    delete_all = "--all" in sys.argv
    load_env()

    conn = connect()
    try:
        with conn.cursor() as cur:
            users = list_users(cur)
            admins = [u for u in users if u[3] == ADMIN_ROLE]
            targets = list(users) if delete_all else [u for u in users if u[3] != ADMIN_ROLE]

            print(f"==> Total users: {len(users)}")
            if delete_all:
                print("==> Mode: delete ALL users (including admins)")
            else:
                print(f"==> Admins kept ({len(admins)}):")
                for u in admins:
                    print(f"    id={u[0]} username={u[1]} email={u[2]}")

            print(f"==> Users to delete ({len(targets)}):")
            for u in targets:
                print(f"    id={u[0]} username={u[1]} email={u[2]} role={u[3]} quota={u[4]}")

            if not targets:
                print("==> Nothing to delete.")
                return 0

            if dry_run:
                print("==> Dry run only — no changes made.")
                return 0

            ids_csv = ",".join(str(u[0]) for u in targets)
            for template in RELATED_DELETE_STATEMENTS:
                table = template.split("FROM ", 1)[1].split(" ", 1)[0]
                if not table_exists(cur, table):
                    continue
                sql = template.format(ids=ids_csv)
                cur.execute(sql)
                print(f"    deleted from {table}: {cur.rowcount}")

            cur.execute(f"DELETE FROM users WHERE id IN ({ids_csv})")
            deleted_users = cur.rowcount
            conn.commit()
            remaining = 0 if delete_all else len(admins)
            print(f"==> Deleted {deleted_users} user(s). Remaining: {remaining}.")
            if delete_all:
                print("==> Register a new account at https://www.spartdata.com — first user becomes admin.")
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
