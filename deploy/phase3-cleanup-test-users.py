#!/usr/bin/env python3
"""Remove loadtest/captest users created during Phase 2/3 benchmarks."""
from __future__ import annotations

import os
import subprocess
import sys

SQL = """
DELETE FROM tokens WHERE user_id IN (SELECT id FROM users WHERE username LIKE 'loadtest_%' OR username LIKE 'captest_%');
DELETE FROM logs WHERE user_id IN (SELECT id FROM users WHERE username LIKE 'loadtest_%' OR username LIKE 'captest_%');
DELETE FROM users WHERE username LIKE 'loadtest_%' OR username LIKE 'captest_%';
SELECT ROW_COUNT() AS deleted_hint;
"""


def main() -> int:
    env_file = "/opt/spartdata-newapi/.env.mysql"
    if not os.path.isfile(env_file):
        print("WARN: no MySQL env — skip cleanup")
        return 0

    for line in open(env_file, encoding="utf-8"):
        line = line.strip()
        if line and "=" in line and not line.startswith("#"):
            k, v = line.split("=", 1)
            os.environ[k] = v

    os.environ.setdefault("MYSQL_HOST", "127.0.0.1")
    os.environ.setdefault("MYSQL_PORT", "3307")

    count_sql = "SELECT COUNT(*) AS c FROM users WHERE username LIKE 'loadtest_%' OR username LIKE 'captest_%'"
    before = subprocess.run(
        ["python3", "/opt/spartdata-web/deploy/phase2-mysql-query.py", count_sql],
        capture_output=True,
        text=True,
        env=os.environ,
    )
    print(f"==> Test users before cleanup: {before.stdout.strip()}")

    for stmt in SQL.strip().split(";"):
        stmt = stmt.strip()
        if not stmt or "ROW_COUNT" in stmt:
            continue
        subprocess.run(
            ["python3", "/opt/spartdata-web/deploy/phase2-mysql-query.py", stmt],
            env=os.environ,
            check=False,
        )

    after = subprocess.run(
        ["python3", "/opt/spartdata-web/deploy/phase2-mysql-query.py", count_sql],
        capture_output=True,
        text=True,
        env=os.environ,
    )
    print(f"==> Test users after cleanup: {after.stdout.strip()}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
