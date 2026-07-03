#!/usr/bin/env python3
"""Redis sliding counter rate limit. stdout: {"ok":bool,"retryAfterSec":int}"""
from __future__ import annotations

import json
import os
import sys

try:
    import redis
except ImportError:
    print(json.dumps({"ok": True, "retryAfterSec": 0, "fallback": True}))
    sys.exit(0)

key = sys.argv[1]
limit = int(sys.argv[2])
window = int(sys.argv[3])
url = os.environ.get("REDIS_URL", "redis://127.0.0.1:6379/2")

try:
    r = redis.Redis.from_url(url, socket_connect_timeout=1, socket_timeout=1)
    pipe = r.pipeline()
    pipe.incr(key)
    pipe.ttl(key)
    count, ttl = pipe.execute()
    if count == 1:
        r.expire(key, window)
        ttl = window
    ok = count <= limit
    retry = max(int(ttl), 1) if not ok else 0
    print(json.dumps({"ok": ok, "retryAfterSec": retry}))
except Exception:
    print(json.dumps({"ok": True, "retryAfterSec": 0, "fallback": True}))
