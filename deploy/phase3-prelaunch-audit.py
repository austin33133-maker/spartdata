#!/usr/bin/env python3
"""Pre-launch audit — prints PASS/WARN/FAIL checklist."""
from __future__ import annotations

import json
import os
import shutil
import subprocess
import sys
import urllib.request

PASS = 0
WARN = 0
FAIL = 0


def ok(msg: str) -> None:
    global PASS
    PASS += 1
    print(f"  PASS  {msg}")


def warn(msg: str) -> None:
    global WARN
    WARN += 1
    print(f"  WARN  {msg}")


def fail(msg: str) -> None:
    global FAIL
    FAIL += 1
    print(f"  FAIL  {msg}")


def run(cmd: list[str], timeout: int = 15) -> tuple[int, str]:
    try:
        p = subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)
        return p.returncode, (p.stdout or "") + (p.stderr or "")
    except Exception as e:
        return 1, str(e)


def section(title: str) -> None:
    print(f"\n== {title} ==")


def main() -> int:
    section("Infrastructure")
    code, out = run(["sudo", "docker", "ps", "--format", "{{.Names}} {{.Status}}"])
    if code != 0:
        fail("docker ps failed")
    else:
        for name in ("spartdata-mysql", "spartdata-newapi"):
            if name in out and "Up" in out:
                ok(f"container {name} running")
            else:
                fail(f"container {name} not healthy")

    code, out = run(["pm2", "jlist"])
    if code == 0 and "spartdata-web" in out and '"status":"online"' in out.replace(" ", ""):
        ok("pm2 spartdata-web online")
    else:
        fail("pm2 spartdata-web not online")

    total, used, free = shutil.disk_usage("/")
    free_gb = free // (1024**3)
    if free_gb >= 10:
        ok(f"disk free {free_gb}GB")
    elif free_gb >= 5:
        warn(f"disk free only {free_gb}GB")
    else:
        fail(f"disk free critical {free_gb}GB")

    section("Database")
    env_mysql = "/opt/spartdata-newapi/.env.mysql"
    studio_env = "/opt/spartdata-web/.env.local"
    if os.path.isfile(env_mysql) and "PHASE2_MYSQL_DONE=1" in open(env_mysql, encoding="utf-8").read():
        ok("MySQL migration marked done")
    else:
        fail("MySQL migration not complete")

    if os.path.isfile(studio_env) and "NEWAPI_DB_BACKEND=mysql" in open(studio_env, encoding="utf-8").read():
        ok("Studio configured for MySQL")
    else:
        warn("Studio .env.local missing NEWAPI_DB_BACKEND=mysql")

    env_file = "/opt/spartdata-newapi/.env.mysql"
    qenv = os.environ.copy()
    if os.path.isfile(env_file):
        for line in open(env_file, encoding="utf-8"):
            line = line.strip()
            if line and "=" in line and not line.startswith("#"):
                k, v = line.split("=", 1)
                qenv[k] = v
    qenv.setdefault("MYSQL_HOST", "127.0.0.1")
    qenv.setdefault("MYSQL_PORT", "3307")

    try:
        p = subprocess.run(
            [
                "python3",
                "/opt/spartdata-web/deploy/phase2-mysql-query.py",
                "SELECT COUNT(*) AS c FROM users",
            ],
            capture_output=True,
            text=True,
            timeout=20,
            env=qenv,
        )
        code, out = p.returncode, (p.stdout or "") + (p.stderr or "")
    except Exception as e:
        code, out = 1, str(e)
    if code == 0:
        try:
            rows = json.loads(out.strip())
            users = int(rows[0]["c"])
            ok(f"MySQL users table readable ({users} users)")
        except Exception:
            fail("MySQL query parse error")
    else:
        fail("MySQL query failed")

    section("Backups & cron")
    if os.path.isdir("/opt/backups/spartdata-newapi/mysql"):
        backups = len([f for f in os.listdir("/opt/backups/spartdata-newapi/mysql") if f.endswith(".sql.gz")])
        if backups >= 1:
            ok(f"MySQL backups present ({backups})")
        else:
            warn("No MySQL backup files yet — run phase3-backup-mysql.sh")
    else:
        warn("MySQL backup dir missing")

    try:
        crontab = open("/etc/crontab", encoding="utf-8").read()
        if "spart-backup" in crontab or "backup-newapi-db" in crontab:
            ok("daily backup cron installed")
        else:
            warn("daily backup cron not found")
        if "spart-log-archive" in crontab:
            ok("log archive cron installed")
        else:
            warn("log archive cron not found")
    except OSError:
        warn("cannot read /etc/crontab")

    section("Security")
    studio = open(studio_env, encoding="utf-8").read() if os.path.isfile(studio_env) else ""
    if os.path.isfile(studio_env) and "REGISTRATION_STRICT=1" in open(studio_env, encoding="utf-8").read():
        if "TURNSTILE_SECRET_KEY=\n" in studio or 'TURNSTILE_SECRET_KEY=""' in studio:
            warn("REGISTRATION_STRICT=1 but Turnstile keys empty — registration blocked")
        else:
            ok("Turnstile keys configured (strict mode)")
    elif "TURNSTILE_SECRET_KEY=" in studio and "NEXT_PUBLIC_TURNSTILE_SITE_KEY=" in studio:
        if "TURNSTILE_SECRET_KEY=\n" in studio or 'TURNSTILE_SECRET_KEY=""' in studio:
            warn("Turnstile keys empty — optional captcha inactive")
        else:
            ok("Turnstile keys configured (optional)")
    else:
        warn("Turnstile not configured — registration allowed with IP rate limits only")

    if os.path.isfile("/etc/nginx/conf.d/spart-auth-rate-limit.conf"):
        ok("nginx auth rate limits present")
    else:
        warn("nginx auth rate limits missing")

    section("Health endpoint")
    try:
        req = urllib.request.Request(
            "http://127.0.0.1:3002/api/health",
            headers={"Host": "www.spartdata.com"},
        )
        with urllib.request.urlopen(req, timeout=10) as r:
            data = json.loads(r.read().decode())
        if data.get("ok"):
            ok("/api/health OK")
        else:
            fail("/api/health not ok")
        backend = data.get("checks", {}).get("newapi_db_backend")
        if backend == "mysql":
            ok("health reports mysql backend")
        else:
            warn(f"health backend={backend}")
        if data.get("checks", {}).get("newapi_db_ping"):
            ok("MySQL ping OK")
        elif backend == "mysql":
            fail("MySQL ping failed")
    except Exception as e:
        fail(f"/api/health unreachable: {e}")

    if os.path.isfile(studio_env) and "REGISTRATION_STRICT=1" in open(studio_env, encoding="utf-8").read():
        ok("registration strict mode on (requires Turnstile)")
    else:
        ok("registration open with IP rate limits (Turnstile optional)")

    if os.path.isfile(studio_env) and "REDIS_URL=" in open(studio_env, encoding="utf-8").read():
        ok("Redis rate limit configured")
    else:
        warn("REDIS_URL not in .env.local")

    section("Summary")
    print(f"  PASS={PASS}  WARN={WARN}  FAIL={FAIL}")
    if FAIL > 0:
        print("\nAudit FAILED — fix FAIL items before launch.")
        return 1
    if WARN > 0:
        print("\nAudit OK with warnings — review WARN items.")
        return 0
    print("\nAudit PASSED.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
