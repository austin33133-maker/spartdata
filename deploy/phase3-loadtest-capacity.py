#!/usr/bin/env python3
"""Capacity load tests — MySQL read/write, New API status, direct register."""
from __future__ import annotations

import json
import os
import random
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

MYSQL_HOST = os.environ.get("MYSQL_HOST", "127.0.0.1")
MYSQL_PORT = int(os.environ.get("MYSQL_PORT", "3307"))
STATUS_URL = os.environ.get("LOAD_STATUS_URL", "http://127.0.0.1:3000/api/status")
REGISTER_URL = os.environ.get("LOAD_REGISTER_URL", "http://127.0.0.1:3000/api/user/register")
CONCURRENCY = int(os.environ.get("LOAD_CONCURRENCY", "20"))
STATUS_TOTAL = int(os.environ.get("LOAD_STATUS_TOTAL", "100"))
REGISTER_TOTAL = int(os.environ.get("LOAD_REGISTER_TOTAL", "30"))


def mysql_ping(i: int) -> tuple[bool, float]:
    t0 = time.time()
    try:
        import pymysql

        conn = pymysql.connect(
            host=MYSQL_HOST,
            port=MYSQL_PORT,
            user=os.environ["MYSQL_USER"],
            password=os.environ["MYSQL_PASSWORD"],
            database=os.environ["MYSQL_DATABASE"],
            connect_timeout=5,
            read_timeout=5,
        )
        with conn.cursor() as cur:
            cur.execute("SELECT COUNT(*) FROM users")
            cur.fetchone()
        conn.close()
        return True, time.time() - t0
    except Exception:
        return False, time.time() - t0


def fetch_status(_: int) -> tuple[bool, int]:
    try:
        with urllib.request.urlopen(STATUS_URL, timeout=10) as r:
            return r.status < 400, r.status
    except urllib.error.HTTPError as e:
        return False, e.code
    except Exception:
        return False, 0


def register_one(i: int) -> tuple[bool, int]:
    user = f"captest_{int(time.time())}_{i}_{random.randint(1000, 9999)}"
    body = json.dumps(
        {
            "username": user,
            "password": "CapTest1!",
            "password2": "CapTest1!",
            "email": f"{user}@example.com",
        }
    ).encode()
    req = urllib.request.Request(
        REGISTER_URL,
        data=body,
        headers={
            "Content-Type": "application/json",
            "X-Forwarded-For": f"10.{random.randint(0, 255)}.{random.randint(0, 255)}.{random.randint(1, 254)}",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as r:
            return r.status < 400, r.status
    except urllib.error.HTTPError as e:
        return False, e.code
    except Exception:
        return False, 0


def bench(name: str, fn, total: int, concurrency: int) -> bool:
    print(f"\n--- {name}: {total} requests, concurrency={concurrency} ---")
    ok = fail = 0
    latencies: list[float] = []
    codes: dict[int, int] = {}
    t0 = time.time()
    with ThreadPoolExecutor(max_workers=concurrency) as pool:
        futs = [pool.submit(fn, i) for i in range(total)]
        for f in as_completed(futs):
            result = f.result()
            if len(result) == 3:
                success, code, lat = result
                latencies.append(lat)
            else:
                success, code = result
            codes[code] = codes.get(code, 0) + 1
            if success:
                ok += 1
            else:
                fail += 1
    elapsed = time.time() - t0
    rps = total / elapsed if elapsed else 0
    rate = ok / total * 100 if total else 0
    print(f"OK={ok} FAIL={fail} success_rate={rate:.1f}% elapsed={elapsed:.1f}s rps={rps:.1f}")
    print("status_codes:", codes)
    if latencies:
        latencies.sort()
        p50 = latencies[len(latencies) // 2]
        p99 = latencies[int(len(latencies) * 0.99)]
        print(f"latency_ms p50={p50*1000:.0f} p99={p99*1000:.0f}")
    target = float(os.environ.get("LOAD_SUCCESS_TARGET", "95"))
    if rate >= target:
        print(f"PASS (>={target}% success)")
        return True
    print(f"WARN (<{target}% success — may be rate-limited)")
    return False


def mysql_bench(total: int, concurrency: int) -> bool:
    print(f"\n--- MySQL ping: {total} queries, concurrency={concurrency} ---")
    ok = fail = 0
    latencies: list[float] = []
    t0 = time.time()

    def wrapped(i: int) -> tuple[bool, float]:
        return mysql_ping(i)

    with ThreadPoolExecutor(max_workers=concurrency) as pool:
        futs = [pool.submit(wrapped, i) for i in range(total)]
        for f in as_completed(futs):
            success, lat = f.result()
            latencies.append(lat)
            if success:
                ok += 1
            else:
                fail += 1
    elapsed = time.time() - t0
    rps = total / elapsed if elapsed else 0
    rate = ok / total * 100 if total else 0
    print(f"OK={ok} FAIL={fail} success_rate={rate:.1f}% elapsed={elapsed:.1f}s qps={rps:.1f}")
    if latencies:
        latencies.sort()
        print(f"latency_ms p50={latencies[len(latencies)//2]*1000:.0f} p99={latencies[int(len(latencies)*0.99)]*1000:.0f}")
    return rate >= 99


def main() -> None:
    env_file = "/opt/spartdata-newapi/.env.mysql"
    if os.path.isfile(env_file):
        for line in open(env_file, encoding="utf-8"):
            line = line.strip()
            if line and not line.startswith("#") and "=" in line:
                k, v = line.split("=", 1)
                os.environ.setdefault(k, v)
    os.environ.setdefault("MYSQL_HOST", "127.0.0.1")
    os.environ.setdefault("MYSQL_PORT", "3307")

    print("========== Phase 3 capacity load test ==========")
    results = []
    results.append(mysql_bench(50, min(10, CONCURRENCY)))
    results.append(bench("New API /api/status", fetch_status, STATUS_TOTAL, CONCURRENCY))
    results.append(bench("Direct register (New API)", register_one, REGISTER_TOTAL, min(10, CONCURRENCY)))

    passed = sum(results)
    print(f"\n========== Summary: {passed}/{len(results)} benchmarks passed ==========")


if __name__ == "__main__":
    main()
