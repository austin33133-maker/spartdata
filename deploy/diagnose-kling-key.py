#!/usr/bin/env python3
"""Diagnose and optionally update Kling channel key."""
from __future__ import annotations

import json
import os
import sys
import time
import urllib.error
import urllib.request

import pymysql

RAW_KEY = (
    sys.argv[1]
    if len(sys.argv) > 1
    else "api-key-kling-ljQ-mH3oztXJBzkn1EMp2UuCYAPVA3f8RVe91_tb-wg"
)


def normalize_kling_key(raw: str) -> str:
    key = raw.strip()
    if "," in key:
        return key
    prefix = "api-key-kling-"
    if key.lower().startswith(prefix):
        key = key[len(prefix) :]
    if "_" in key and "," not in key:
        access, secret = key.rsplit("_", 1)
        if access and secret and len(secret) >= 8:
            return f"{access},{secret}"
    return raw.strip()


def load_env() -> None:
    for line in open("/opt/spartdata-newapi/.env.mysql", encoding="utf-8"):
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
        cursorclass=pymysql.cursors.DictCursor,
    )


def probe_kling(base: str, access: str, secret: str) -> tuple[int, str]:
    """Try Kling JWT token endpoint pattern used by New API."""
    import jwt

    now = int(time.time())
    payload = {"iss": access, "exp": now + 1800, "nbf": now - 5}
    token = jwt.encode(payload, secret, algorithm="HS256", headers={"alg": "HS256", "typ": "JWT"})
    url = f"{base.rstrip('/')}/v1/videos/text2video"
    body = json.dumps({"model_name": "kling-v2-master", "prompt": "test", "duration": "5"}).encode()
    req = urllib.request.Request(
        url,
        data=body,
        method="POST",
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return resp.status, resp.read(300).decode("utf-8", errors="replace")
    except urllib.error.HTTPError as e:
        return e.code, e.read(400).decode("utf-8", errors="replace")
    except Exception as e:
        return 0, str(e)


def main() -> int:
    load_env()
    normalized = normalize_kling_key(RAW_KEY)
    print("normalized_has_comma:", "," in normalized)
    if "," in normalized:
        ak, sk = normalized.split(",", 1)
        print("access_len:", len(ak), "secret_len:", len(sk))
    else:
        print("WARN: could not split into access,secret — New API Kling channel will fail")
        print("raw_len:", len(RAW_KEY))

    conn = connect()
    with conn.cursor() as cur:
        cur.execute(
            "SELECT id, name, type, status, base_url, models, LENGTH(`key`) key_len, `key` "
            "FROM channels WHERE type=50 OR name LIKE '%Kling%' OR name LIKE '%可灵%'"
        )
        rows = cur.fetchall()
        print("\n=== kling channels ===")
        for r in rows:
            k = (r.pop("key") or "")[:6] + "..." if r.get("key_len") else "(empty)"
            r["key_preview"] = k
            print(json.dumps(r, ensure_ascii=False, default=str))

        if "--apply" in sys.argv and "," in normalized:
            cur.execute(
                "UPDATE channels SET `key`=%s, status=1, base_url='https://api.klingai.com' "
                "WHERE type=50 OR name LIKE '%Kling%' OR name LIKE '%可灵%'",
                (normalized,),
            )
            conn.commit()
            print(f"\nAPPLIED key to {cur.rowcount} channel(s)")

    conn.close()

    if "," in normalized:
        ak, sk = normalized.split(",", 1)
        code, body = probe_kling("https://api.klingai.com", ak, sk)
        print(f"\nupstream_probe HTTP {code}: {body[:240]}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
