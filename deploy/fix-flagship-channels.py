#!/usr/bin/env python3
"""Fix Kling/Seedance upstream + trim each direct channel to 2 flagship models."""
from __future__ import annotations

import json
import os
import sys
import time
import urllib.error
import urllib.request

import pymysql

KLING_BASE = "https://api-beijing.klingai.com"
SEEDANCE_BASE = "https://ark.cn-beijing.volces.com"

# Two best models per direct upstream channel
CHANNEL_MODELS: dict[str, dict[str, object]] = {
    "DeepSeek 官方": {
        "models": ["deepseek-chat", "deepseek-reasoner"],
        "mapping": {
            "deepseek-chat": "deepseek-chat",
            "deepseek-reasoner": "deepseek-reasoner",
        },
    },
    "通义千问 DashScope": {
        "models": ["qwen-max", "qwen-plus"],
        "mapping": {
            "qwen-max": "qwen-max",
            "qwen-plus": "qwen-plus",
            "doubao-pro-32k": "qwen-max",
        },
    },
    "可灵 Kling": {
        "models": ["kling-v2-master", "kling-v2-1-master"],
        "mapping": {
            "kling-3": "kling-v2-master",
            "kling-v2-6": "kling-v2-1-master",
        },
    },
    "火山引擎 Seedance 2.0": {
        "models": [
            "doubao-seedance-2-0-260128",
            "doubao-seedance-2-0-fast-260128",
        ],
        "mapping": {
            "seedance-2": "doubao-seedance-2-0-260128",
            "seedance-2-fast": "doubao-seedance-2-0-fast-260128",
        },
    },
}


def load_env() -> None:
    for path in ("/opt/spartdata-newapi/.env.mysql", "/tmp/upstream-keys.env"):
        if os.path.isfile(path):
            for line in open(path, encoding="utf-8"):
                line = line.strip()
                if line and "=" in line and not line.startswith("#"):
                    k, v = line.split("=", 1)
                    os.environ.setdefault(k.strip(), v.strip())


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


def normalize_kling_key(raw: str) -> str:
    """Keep api-key-kling-* bearer tokens intact; legacy AK,SK still supported."""
    key = raw.strip()
    if key.lower().startswith("api-key-kling-"):
        return key
    if "," in key or "|" in key:
        return key
    prefix = "api-key-kling-"
    if key.lower().startswith(prefix):
        return key
    if "_" in key:
        access, secret = key.rsplit("_", 1)
        if access and secret and len(secret) >= 8:
            return f"{access},{secret}"
    return key


def sync_channel_models(cur: pymysql.cursors.DictCursor, channel_id: int, cfg: dict[str, object]) -> None:
    models: list[str] = cfg["models"]  # type: ignore[assignment]
    mapping: dict[str, str] = cfg["mapping"]  # type: ignore[assignment]
    all_models = list(dict.fromkeys([*models, *mapping.keys()]))
    cur.execute(
        "UPDATE channels SET models=%s, model_mapping=%s WHERE id=%s",
        (",".join(models), json.dumps(mapping, ensure_ascii=False), channel_id),
    )
    cur.execute(
        "DELETE FROM abilities WHERE channel_id=%s AND model NOT IN (%s)"
        % (channel_id, ",".join(["%s"] * len(all_models))),
        all_models,
    )
    for model in all_models:
        cur.execute(
            "SELECT 1 FROM abilities WHERE channel_id=%s AND model=%s AND `group`='default' LIMIT 1",
            (channel_id, model),
        )
        if not cur.fetchone():
            cur.execute(
                "INSERT INTO abilities (`group`, model, channel_id, enabled, priority, weight, tag) "
                "VALUES ('default', %s, %s, 1, 0, 0, '')",
                (model, channel_id),
            )
        else:
            cur.execute(
                "UPDATE abilities SET enabled=1 WHERE channel_id=%s AND model=%s",
                (channel_id, model),
            )


def probe_kling_bearer(key: str) -> dict[str, object]:
    url = f"{KLING_BASE}/v1/videos/text2video"
    body = json.dumps(
        {"model_name": "kling-v2-master", "prompt": "ping", "duration": "5"}
    ).encode()
    req = urllib.request.Request(
        url,
        data=body,
        method="POST",
        headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return {"ok": True, "http": resp.status, "body": resp.read(200).decode()[:200]}
    except urllib.error.HTTPError as e:
        return {"ok": False, "http": e.code, "error": e.read(300).decode()[:300]}


def probe_seedance(key: str) -> dict[str, object]:
    url = f"{SEEDANCE_BASE}/api/v3/models"
    req = urllib.request.Request(url, headers={"Authorization": f"Bearer {key}"}, method="GET")
    try:
        with urllib.request.urlopen(req, timeout=20) as resp:
            return {"ok": True, "http": resp.status, "body": resp.read(200).decode()[:200]}
    except urllib.error.HTTPError as e:
        return {"ok": False, "http": e.code, "error": e.read(300).decode()[:300]}


def main() -> int:
    load_env()
    apply = "--apply" in sys.argv
    kling_key = normalize_kling_key(os.environ.get("UPSTREAM_KLING_KEY", "").strip())
    seedance_key = os.environ.get("UPSTREAM_SEEDANCE_KEY", "").strip()

    report: dict[str, object] = {"apply": apply, "channels": {}, "probes": {}}

    conn = connect()
    try:
        with conn.cursor() as cur:
            if not kling_key:
                cur.execute("SELECT `key` FROM channels WHERE name=%s LIMIT 1", ("可灵 Kling",))
                row = cur.fetchone()
                if row and row.get("key"):
                    kling_key = normalize_kling_key(str(row["key"]))
            if not seedance_key:
                cur.execute("SELECT `key` FROM channels WHERE name=%s LIMIT 1", ("火山引擎 Seedance 2.0",))
                row = cur.fetchone()
                if row and row.get("key"):
                    seedance_key = str(row["key"]).strip()

            if kling_key:
                report["probes"]["kling_upstream"] = probe_kling_bearer(kling_key)
            if seedance_key:
                report["probes"]["seedance_upstream"] = probe_seedance(seedance_key)

            cur.execute("SELECT id, name, base_url, LENGTH(`key`) key_len FROM channels ORDER BY id")
            rows = cur.fetchall()
            for row in rows:
                name = row["name"]
                if name not in CHANNEL_MODELS:
                    continue
                cfg = CHANNEL_MODELS[name]
                entry = {
                    "id": row["id"],
                    "base_url_before": row["base_url"],
                    "models": cfg["models"],
                }
                if apply:
                    if name == "可灵 Kling" and kling_key:
                        cur.execute(
                            "UPDATE channels SET base_url=%s, `key`=%s, status=1 WHERE id=%s",
                            (KLING_BASE, kling_key, row["id"]),
                        )
                        entry["base_url_after"] = KLING_BASE
                    elif name == "可灵 Kling":
                        cur.execute(
                            "UPDATE channels SET base_url=%s, status=1 WHERE id=%s",
                            (KLING_BASE, row["id"]),
                        )
                        entry["base_url_after"] = KLING_BASE
                    if name == "火山引擎 Seedance 2.0" and seedance_key:
                        cur.execute(
                            "UPDATE channels SET base_url=%s, `key`=%s, status=1 WHERE id=%s",
                            (SEEDANCE_BASE, seedance_key, row["id"]),
                        )
                        entry["base_url_after"] = SEEDANCE_BASE
                    sync_channel_models(cur, row["id"], cfg)
                report["channels"][name] = entry
            if apply:
                conn.commit()
    finally:
        conn.close()

    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
