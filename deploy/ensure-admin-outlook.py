#!/usr/bin/env python3
"""Promote or create admin user max-1688@outlook.com (role=100)."""
from __future__ import annotations

import os
import secrets
import sys
import time

import bcrypt
import pymysql

ADMIN_ROLE = 100
EMAIL = "max-1688@outlook.com"
USERNAME = EMAIL
DISPLAY = "max-1688"
DEFAULT_QUOTA = 50_000_000
DEFAULT_PASS = os.environ.get("ADMIN_INIT_PASSWORD", "SpartAdmin2026!")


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


def hash_password(raw: str) -> str:
    return bcrypt.hashpw(raw.encode(), bcrypt.gensalt(rounds=10)).decode()


def main() -> int:
    dry_run = "--dry-run" in sys.argv
    reset_pass = "--reset-password" in sys.argv
    load_env()

    conn = connect()
    try:
        with conn.cursor() as cur:
            cur.execute(
                "SELECT id, username, email, role, status, quota FROM users "
                "WHERE username = %s OR email = %s LIMIT 1",
                (USERNAME, EMAIL),
            )
            row = cur.fetchone()

            if row:
                user_id, uname, email, role, status, quota = row
                print(f"==> Found user id={user_id} username={uname} role={role} quota={quota}")
                if dry_run:
                    print("==> Would set role=100, status=1")
                    return 0
                updates = ["role=%s", "status=1", "email=%s", "deleted_at=NULL"]
                params: list = [ADMIN_ROLE, EMAIL]
                if reset_pass:
                    updates.append("password=%s")
                    params.append(hash_password(DEFAULT_PASS))
                    print(f"==> Password reset to: {DEFAULT_PASS}")
                params.append(user_id)
                cur.execute(
                    f"UPDATE users SET {', '.join(updates)} WHERE id=%s",
                    tuple(params),
                )
            else:
                print(f"==> Creating admin {USERNAME}")
                if dry_run:
                    return 0
                now = int(time.time())
                pw = hash_password(DEFAULT_PASS)
                access = secrets.token_hex(16)
                cur.execute(
                    """
                    INSERT INTO users (
                      username, password, display_name, role, status, email,
                      quota, used_quota, request_count, `group`, access_token,
                      created_at, updated_at
                    ) VALUES (
                      %s, %s, %s, %s, 1, %s,
                      %s, 0, 0, 'default', %s,
                      %s, %s
                    )
                    """,
                    (
                        USERNAME,
                        pw,
                        DISPLAY,
                        ADMIN_ROLE,
                        EMAIL,
                        DEFAULT_QUOTA,
                        access,
                        now,
                        now,
                    ),
                )
                user_id = cur.lastrowid
                print(f"==> Created id={user_id} initial password: {DEFAULT_PASS}")

            cur.execute(
                "INSERT INTO options (`key`, value) VALUES ('RootUserEmail', %s) "
                "ON DUPLICATE KEY UPDATE value = VALUES(value)",
                (EMAIL,),
            )
            conn.commit()

            cur.execute(
                "SELECT id, username, email, role, status, quota FROM users WHERE role=%s",
                (ADMIN_ROLE,),
            )
            print("==> Admin users:")
            for r in cur.fetchall():
                print(f"    id={r[0]} username={r[1]} email={r[2]} role={r[3]} quota={r[5]}")
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
