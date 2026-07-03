#!/usr/bin/env python3
"""Restore drill: verify latest MySQL backup is readable (no full restore)."""
from __future__ import annotations

import gzip
import subprocess
import sys
from pathlib import Path

BACKUP_DIR = Path("/opt/backups/spartdata-newapi/mysql")


def main() -> int:
    files = sorted(BACKUP_DIR.glob("spartdata_newapi-*.sql.gz"))
    if not files:
        print("WARN: no MySQL backups found — run phase3-backup-mysql.sh first")
        return 1

    latest = files[-1]
    print(f"==> Restore drill: inspect {latest.name}")

    with gzip.open(latest, "rt", encoding="utf-8", errors="replace") as f:
        sample = f.read(2_000_000)

    size_mb = latest.stat().st_size / (1024 * 1024)
    print(f"    size={size_mb:.2f}MB compressed")

    checks = {
        "CREATE TABLE": "CREATE TABLE" in sample,
        "users table": "`users`" in sample or "INSERT INTO `users`" in sample or "INSERT INTO users" in sample,
    }
    for name, ok in checks.items():
        print(f"    {'PASS' if ok else 'FAIL'}  contains {name}")

    rc = subprocess.run(["gzip", "-t", str(latest)], capture_output=True).returncode
    if rc == 0:
        print("    PASS  gzip integrity")
    else:
        print("    FAIL  gzip corrupt")
        return 1

    if all(checks.values()):
        print("==> Restore drill PASSED (backup readable)")
        return 0
    print("==> Restore drill FAILED")
    return 1


if __name__ == "__main__":
    sys.exit(main())
