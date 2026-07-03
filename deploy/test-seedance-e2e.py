#!/usr/bin/env python3
"""E2E probe: Ark upstream + Spart gateway for Seedance video."""
from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.request

CHANNEL_ID = 5


def load_env() -> None:
    for line in open("/opt/spartdata-newapi/.env.mysql", encoding="utf-8"):
        line = line.strip()
        if line and "=" in line and not line.startswith("#"):
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())


def http(method: str, url: str, headers: dict | None = None, body: dict | None = None, timeout: int = 30) -> dict:
    data = None
    hdrs = dict(headers or {})
    if body is not None:
        data = json.dumps(body).encode()
        hdrs.setdefault("Content-Type", "application/json")
    req = urllib.request.Request(url, data=data, headers=hdrs, method=method)
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            raw = resp.read(4000).decode("utf-8", errors="replace")
            try:
                parsed = json.loads(raw) if raw.strip() else {}
            except json.JSONDecodeError:
                parsed = {"raw": raw[:800]}
            return {"ok": True, "status": resp.status, "body": parsed}
    except urllib.error.HTTPError as e:
        raw = e.read(4000).decode("utf-8", errors="replace")
        try:
            parsed = json.loads(raw) if raw.strip() else {}
        except json.JSONDecodeError:
            parsed = {"raw": raw[:800]}
        return {"ok": False, "status": e.code, "body": parsed}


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
        cur.execute("SELECT base_url, `key`, models, model_mapping FROM channels WHERE id=%s", (CHANNEL_ID,))
        ch = cur.fetchone()
        cur.execute(
            "SELECT `key` FROM tokens WHERE status=1 AND `group`='default' ORDER BY id DESC LIMIT 1"
        )
        tok = cur.fetchone()
    conn.close()

    if not ch or not ch["key"]:
        print(json.dumps({"error": "seedance channel key missing"}, ensure_ascii=False))
        return 1

    ark_key = ch["key"].strip()
    base = ch["base_url"].rstrip("/")
    model = "doubao-seedance-2-0-260128"
    user_token = (tok or {}).get("key", "").strip()

    results: dict = {
        "channel": {
            "base_url": base,
            "models": ch["models"],
            "model_mapping": ch["model_mapping"],
            "key_len": len(ark_key),
        },
        "has_user_token": bool(user_token),
    }

    # 1) Ark models list
    results["ark_models"] = http("GET", f"{base}/api/v3/models", {"Authorization": f"Bearer {ark_key}"})

    # 2) Try common Ark video task create endpoints
    video_bodies = [
        {
            "model": model,
            "content": [{"type": "text", "text": "A cat walking on the beach at sunset, cinematic."}],
        },
        {
            "model": model,
            "prompt": "A cat walking on the beach at sunset, cinematic.",
        },
    ]
    video_paths = [
        "/api/v3/contents/generations/tasks",
        "/api/v3/videos/generations",
        "/api/v3/video/generations",
    ]
    results["ark_video_probes"] = []
    for path in video_paths:
        for body in video_bodies:
            r = http("POST", base + path, {"Authorization": f"Bearer {ark_key}"}, body, timeout=45)
            results["ark_video_probes"].append({"path": path, "body_keys": list(body.keys()), **r})
            if r.get("ok"):
                break
        if any(p.get("ok") for p in results["ark_video_probes"] if p["path"] == path):
            break

    # 3) Spart gateway (localhost newapi or public)
    if user_token:
        gw_bodies = [
            {
                "model": "seedance-2",
                "prompt": "A cat walking on the beach at sunset, cinematic.",
                "aspect_ratio": "16:9",
                "duration": 5,
            }
        ]
        for host in ("http://127.0.0.1:3000", "https://www.spartdata.com"):
            for ep in ("/v1/videos/generations", "/v1/video/generations"):
                r = http(
                    "POST",
                    host + ep,
                    {"Authorization": f"Bearer {user_token}"},
                    gw_bodies[0],
                    timeout=45,
                )
                results.setdefault("gateway_probes", []).append({"host": host, "path": ep, **r})

    print(json.dumps(results, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
