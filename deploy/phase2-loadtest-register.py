#!/usr/bin/env python3
"""Registration load test against Studio auth proxy (safe localhost)."""
from __future__ import annotations

import json
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed

BASE = "http://127.0.0.1:3002"
HOST = "www.spartdata.com"
CONCURRENCY = int(__import__("os").environ.get("LOAD_CONCURRENCY", "5"))
TOTAL = int(__import__("os").environ.get("LOAD_TOTAL", "10"))


def one_register(i: int) -> tuple[bool, int, str]:
    user = f"loadtest_{int(time.time())}_{i}"
    body = json.dumps(
        {
            "username": user,
            "password": "LoadTest1!",
            "email": f"{user}@example.com",
        }
    ).encode()
    req = urllib.request.Request(
        f"{BASE}/api/studio/auth/register",
        data=body,
        headers={
            "Content-Type": "application/json",
            "Host": HOST,
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as r:
            return r.status < 400, r.status, user
    except urllib.error.HTTPError as e:
        return False, e.code, user
    except Exception as e:
        return False, 0, str(e)


def main() -> None:
    print(f"Load test: {TOTAL} registrations, concurrency={CONCURRENCY}")
    ok = fail = 0
    codes: dict[int, int] = {}
    t0 = time.time()
    with ThreadPoolExecutor(max_workers=CONCURRENCY) as pool:
        futs = [pool.submit(one_register, i) for i in range(TOTAL)]
        for f in as_completed(futs):
            success, code, _ = f.result()
            codes[code] = codes.get(code, 0) + 1
            if success:
                ok += 1
            else:
                fail += 1
    elapsed = time.time() - t0
    rps = TOTAL / elapsed if elapsed else 0
    rate = ok / TOTAL * 100 if TOTAL else 0
    print(f"OK={ok} FAIL={fail} success_rate={rate:.1f}% elapsed={elapsed:.1f}s rps={rps:.1f}")
    print("status_codes:", codes)
    if rate < 99:
        print("WARN: below 99% target (may be rate-limited — expected on production)")


if __name__ == "__main__":
    main()
