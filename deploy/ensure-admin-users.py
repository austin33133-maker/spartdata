#!/usr/bin/env python3
"""Promote or create admin users (role=100) by email."""
from __future__ import annotations

import os
import secrets
import sys
import time

import bcrypt
import pymysql

ADMIN_ROLE = 100
DEFAULT_QUOTA = 50_000_000
DEFAULT_PASS = os.environ.get("ADMIN_INIT_PASSWORD", "SpartAdmin2026!")

DEFAULT_ADMINS = [
    "max-1688@outlook.com",
    "spartdata@sohu.com",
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


def hash_password(raw: str) -> str:
    return bcrypt.hashpw(raw.encode(), bcrypt.gensalt(rounds=10)).decode()


def display_name(email: str) -> str:
    return email.split("@", 1)[0]


def ensure_admin(cur, email: str, *, dry_run: bool, reset_pass: bool) -> None:
    cur.execute(
        "SELECT id, username, email, role, status, quota FROM users "
        "WHERE username = %s OR email = %s LIMIT 1",
        (email, email),
    )
    row = cur.fetchone()

    if row:
        user_id, uname, db_email, role, status, quota = row
        print(f"==> Found {email} id={user_id} username={uname} role={role} quota={quota}")
        if dry_run:
            print("    Would set role=100, status=1")
            return
        updates = ["role=%s", "status=1", "email=%s", "deleted_at=NULL"]
        params: list = [ADMIN_ROLE, email]
        if quota is None or quota < DEFAULT_QUOTA:
            updates.append("quota=%s")
            params.append(DEFAULT_QUOTA)
        if reset_pass:
            updates.append("password=%s")
            params.append(hash_password(DEFAULT_PASS))
            print(f"    Password reset to: {DEFAULT_PASS}")
        params.append(user_id)
        cur.execute(f"UPDATE users SET {', '.join(updates)} WHERE id=%s", tuple(params))
        print(f"    Promoted to admin (role=100)")
        return

    print(f"==> Creating admin {email}")
    if dry_run:
        return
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
            email,
            pw,
            display_name(email),
            ADMIN_ROLE,
            email,
            DEFAULT_QUOTA,
            access,
            now,
            now,
        ),
    )
    print(f"    Created id={cur.lastrowid} initial password: {DEFAULT_PASS}")


def main() -> int:
    dry_run = "--dry-run" in sys.argv
    reset_pass = "--reset-password" in sys.argv
    emails = [a for a in sys.argv[1:] if not a.startswith("--")] or DEFAULT_ADMINS
    load_env()

    conn = connect()
    try:
        with conn.cursor() as cur:
            for email in emails:
                ensure_admin(cur, email.strip().lower(), dry_run=dry_run, reset_pass=reset_pass)

            if not dry_run:
                cur.execute(
                    "INSERT INTO options (`key`, value) VALUES ('RootUserEmail', %s) "
                    "ON DUPLICATE KEY UPDATE value = VALUES(value)",
                    (emails[0],),
                )
                conn.commit()

            cur.execute(
                "SELECT id, username, email, role, status, quota FROM users WHERE role=%s ORDER BY id",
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
