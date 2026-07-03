#!/usr/bin/env python3
"""Test Spart gateway video route for seedance-2 (no secrets printed)."""
from __future__ import annotations

import json
import os
import urllib.error
import urllib.request

import pymysql


def load_env() -> None:
    for line in open("/opt/spartdata-newapi/.env.mysql", encoding="utf-8"):
        line = line.strip()
        if line and "=" in line and not line.startswith("#"):
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())


def post(url: str, token: str, body: dict) -> dict:
    req = urllib.request.Request(
        url,
        data=json.dumps(body).encode(),
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=45) as resp:
            raw = resp.read(4000).decode("utf-8", errors="replace")
            return {"ok": True, "status": resp.status, "body": json.loads(raw) if raw.strip() else {}}
    except urllib.error.HTTPError as e:
        raw = e.read(4000).decode("utf-8", errors="replace")
        try:
            body_json = json.loads(raw) if raw.strip() else {}
        except json.JSONDecodeError:
            body_json = {"raw": raw[:500]}
        return {"ok": False, "status": e.code, "body": body_json}


def main() -> int:
    load_env()
    conn = pymysql.connect(
        host=os.environ.get("MYSQL_HOST", "127.0.0.1"),
        port=int(os.environ.get("MYSQL_PORT", "3307")),
        user=os.environ["MYSQL_USER"],
        password=os.environ["MYSQL_PASSWORD"],
        database=os.environ["MYSQL_DATABASE"],
        charset="utf8mb4",
        cursorclass=pymysql.cursors.DictCursor,
    )
    with conn.cursor() as cur:
        cur.execute(
            "SELECT t.`key`, u.username FROM tokens t JOIN users u ON u.id=t.user_id "
            "WHERE t.status=1 ORDER BY t.id DESC LIMIT 1"
        )
        row = cur.fetchone()
    conn.close()

    if not row or not row["key"]:
        print(json.dumps({"error": "no_active_token", "hint": "run backfill-user-tokens.py"}, ensure_ascii=False))
        return 1

    token = row["key"].strip()
    payload = {
        "model": "seedance-2",
        "prompt": "A cat walking on the beach at sunset, cinematic.",
        "seconds": "5",
        "metadata": {"ratio": "16:9", "duration": 5, "resolution": "720p"},
    }

    result = {
        "user": row["username"],
        "token_prefix": token[:8] + "...",
        "video_generations": post("http://127.0.0.1:3000/v1/video/generations", token, payload),
        "videos": post("http://127.0.0.1:3000/v1/videos", token, payload),
    }
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
