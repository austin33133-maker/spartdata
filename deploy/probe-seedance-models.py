#!/usr/bin/env python3
"""Find activated Seedance models on Ark and test video task creation."""
from __future__ import annotations

import json
import os
import urllib.error
import urllib.request

CHANNEL_ID = 5
TASK_PATH = "/api/v3/contents/generations/tasks"


def load_env() -> None:
    for line in open("/opt/spartdata-newapi/.env.mysql", encoding="utf-8"):
        line = line.strip()
        if line and "=" in line and not line.startswith("#"):
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())


def post(base: str, key: str, model: str) -> dict:
    body = {
        "model": model,
        "content": [{"type": "text", "text": "A red apple on white table, product shot."}],
    }
    req = urllib.request.Request(
        base.rstrip("/") + TASK_PATH,
        data=json.dumps(body).encode(),
        headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=45) as resp:
            return {"model": model, "ok": True, "status": resp.status, "body": json.loads(resp.read().decode())}
    except urllib.error.HTTPError as e:
        raw = e.read(800).decode("utf-8", errors="replace")
        try:
            body_json = json.loads(raw)
        except json.JSONDecodeError:
            body_json = {"raw": raw[:400]}
        return {"model": model, "ok": False, "status": e.code, "body": body_json}


def main() -> int:
    load_env()
    import pymysql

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
        cur.execute("SELECT base_url, `key` FROM channels WHERE id=%s", (CHANNEL_ID,))
        ch = cur.fetchone()
    conn.close()

    key = ch["key"].strip()
    base = ch["base_url"]

    req = urllib.request.Request(
        base.rstrip("/") + "/api/v3/models",
        headers={"Authorization": f"Bearer {key}"},
    )
    with urllib.request.urlopen(req, timeout=20) as resp:
        models_data = json.loads(resp.read().decode())

    all_models = models_data.get("data") or []
    seedance = [m for m in all_models if "seedance" in (m.get("id") or "").lower() or "seedance" in (m.get("name") or "").lower()]
    active_seedance = [m for m in seedance if (m.get("status") or "").lower() not in ("shutdown", "deprecated")]

    candidates = [m["id"] for m in active_seedance if m.get("id")]
    # also probe configured + legacy ids
    for mid in (
        "doubao-seedance-2-0-260128",
        "doubao-seedance-2-0-fast-260128",
        "doubao-seedance-1-0-pro-250528",
        "doubao-seedance-1-0-lite-250528",
    ):
        if mid not in candidates:
            candidates.append(mid)

    probes = [post(base, key, model) for model in candidates[:12]]

    print(
        json.dumps(
            {
                "seedance_in_catalog": seedance[:20],
                "active_seedance_ids": [m.get("id") for m in active_seedance],
                "probes": probes,
            },
            ensure_ascii=False,
            indent=2,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
