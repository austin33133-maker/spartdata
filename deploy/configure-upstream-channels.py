#!/usr/bin/env python3
"""Configure DeepSeek / Qwen / Kling upstream channels in New API MySQL."""
from __future__ import annotations

import json
import os
import sys
import time

import pymysql

# New API channel types (CalciumIon/new-api)
TYPE_DEEPSEEK = 43
TYPE_ALI = 17
TYPE_KLING = 50  # 可灵 Kling
TYPE_DOUBAO_VIDEO = 54  # 火山方舟 Seedance / 豆包视频

# Two flagship models per direct upstream channel
DEEPSEEK_MODELS = ["deepseek-chat", "deepseek-reasoner"]
QWEN_MODELS = ["qwen-max", "qwen-plus"]
KLING_MODELS = ["kling-v2-master", "kling-v2-1-master"]
SEEDANCE_MODELS = ["doubao-seedance-2-0-260128", "doubao-seedance-2-0-fast-260128"]

KLING_BASE_URL = "https://api-beijing.klingai.com"

STUDIO_CHAT_MAP = {
    "doubao-pro-32k": "qwen-max",  # placeholder until doubao key
    "qwen-max": "qwen-max",
    "deepseek-chat": "deepseek-chat",
}

KLING_VIDEO_MAP = {
    "kling-3": "kling-v2-master",
    "kling-v2-6": "kling-v2-1-master",
}

SEEDANCE_VIDEO_MAP = {
    "seedance-2": "doubao-seedance-2-0-260128",
    "seedance-2-fast": "doubao-seedance-2-0-fast-260128",
}


def normalize_kling_key(raw: str) -> str:
    """Pass through api-key-kling-* bearer tokens; legacy AK,SK still supported."""
    key = raw.strip()
    if key.lower().startswith("api-key-kling-"):
        return key
    if "," in key or "|" in key:
        return key
    prefix = "api-key-kling-"
    core = key[len(prefix) :] if key.lower().startswith(prefix) else key
    if "_" in core:
        access, secret = core.rsplit("_", 1)
        if access and secret and len(secret) >= 8:
            return f"{access},{secret}"
    return key


def load_env() -> None:
    for path in ("/opt/spartdata-newapi/.env.mysql", "/tmp/upstream-keys.env"):
        if os.path.isfile(path):
            for line in open(path, encoding="utf-8"):
                line = line.strip()
                if line and "=" in line and not line.startswith("#"):
                    k, v = line.split("=", 1)
                    os.environ.setdefault(k.strip(), v.strip())


def connect_from_dsn() -> pymysql.connections.Connection:
    host = os.environ.get("MYSQL_HOST", "127.0.0.1")
    port = int(os.environ.get("MYSQL_PORT", "3307"))
    user = os.environ.get("MYSQL_USER", "spartapi")
    password = os.environ.get("MYSQL_PASSWORD", "")
    database = os.environ.get("MYSQL_DATABASE", "spartdata_newapi")

    if not password:
        import subprocess

        out = subprocess.check_output(
            ["sudo", "docker", "exec", "spartdata-newapi", "printenv", "SQL_DSN"],
            text=True,
        ).strip()
        creds, rest = out.split("@", 1)
        user, password = creds.split(":", 1)
        host_port, database = rest.replace("tcp(", "").split(")/", 1)
        host, port_str = host_port.split(":")
        if host == "mysql":
            host = "127.0.0.1"
            port = 3307
        else:
            port = int(port_str.split("?")[0])

    return pymysql.connect(
        host=host,
        port=port,
        user=user,
        password=password,
        database=database.split("?")[0],
        charset="utf8mb4",
        cursorclass=pymysql.cursors.DictCursor,
    )


def upsert_channel(
    cur: pymysql.cursors.DictCursor,
    *,
    name: str,
    channel_type: int,
    key: str,
    base_url: str,
    models: list[str],
    model_mapping: dict[str, str] | None = None,
    priority: int = 10,
) -> int:
    cur.execute("SELECT id FROM channels WHERE name = %s LIMIT 1", (name,))
    row = cur.fetchone()
    models_csv = ",".join(models)
    mapping_json = json.dumps(model_mapping or {}, ensure_ascii=False)
    now = int(time.time())

    if row:
        channel_id = row["id"]
        cur.execute(
            """
            UPDATE channels SET
              type = %s, `key` = %s, status = 1, base_url = %s,
              models = %s, model_mapping = %s, priority = %s,
              weight = 1, auto_ban = 0
            WHERE id = %s
            """,
            (channel_type, key, base_url, models_csv, mapping_json, priority, channel_id),
        )
    else:
        cur.execute(
            """
            INSERT INTO channels (
              type, `key`, status, name, weight, created_time, base_url,
              models, `group`, used_quota, model_mapping, priority, auto_ban
            ) VALUES (%s, %s, 1, %s, 1, %s, %s, %s, 'default', 0, %s, %s, 0)
            """,
            (channel_type, key, name, now, base_url, models_csv, mapping_json, priority),
        )
        channel_id = cur.lastrowid

    for model in models:
        cur.execute(
            "SELECT 1 FROM abilities WHERE channel_id = %s AND model = %s AND `group` = 'default' LIMIT 1",
            (channel_id, model),
        )
        if not cur.fetchone():
            cur.execute(
                "INSERT INTO abilities (`group`, model, channel_id, enabled, priority, weight, tag) "
                "VALUES ('default', %s, %s, 1, 0, 0, '')",
                (model, channel_id),
            )

    for alias, upstream in (model_mapping or {}).items():
        cur.execute(
            "SELECT 1 FROM abilities WHERE channel_id = %s AND model = %s AND `group` = 'default' LIMIT 1",
            (channel_id, alias),
        )
        if not cur.fetchone():
            cur.execute(
                "INSERT INTO abilities (`group`, model, channel_id, enabled, priority, weight, tag) "
                "VALUES ('default', %s, %s, 1, 0, 0, '')",
                (alias, channel_id),
            )

    return int(channel_id)


def normalize_seedance_key(raw: str) -> str:
    """Ark expects a single Bearer API Key from 火山方舟控制台."""
    key = raw.strip()
    if key.lower().startswith("secret access key:"):
        key = key.split(":", 1)[1].strip()
    return key


def main() -> int:
    load_env()
    deepseek_key = os.environ.get("UPSTREAM_DEEPSEEK_KEY", "").strip()
    qwen_key = os.environ.get("UPSTREAM_QWEN_KEY", "").strip()
    kling_key = os.environ.get("UPSTREAM_KLING_KEY", "").strip()
    seedance_key = os.environ.get("UPSTREAM_SEEDANCE_KEY", "").strip()

    if not any([deepseek_key, qwen_key, kling_key, seedance_key]):
        print(
            "Set UPSTREAM_DEEPSEEK_KEY / UPSTREAM_QWEN_KEY / UPSTREAM_KLING_KEY / UPSTREAM_SEEDANCE_KEY",
            file=sys.stderr,
        )
        return 1

    conn = connect_from_dsn()
    results: dict[str, int] = {}
    try:
        with conn.cursor() as cur:
            if deepseek_key:
                results["deepseek"] = upsert_channel(
                    cur,
                    name="DeepSeek 官方",
                    channel_type=TYPE_DEEPSEEK,
                    key=deepseek_key,
                    base_url="https://api.deepseek.com",
                    models=DEEPSEEK_MODELS,
                    model_mapping={"deepseek-chat": "deepseek-chat"},
                    priority=20,
                )

            if qwen_key:
                results["qwen"] = upsert_channel(
                    cur,
                    name="通义千问 DashScope",
                    channel_type=TYPE_ALI,
                    key=qwen_key,
                    base_url="https://dashscope.aliyuncs.com",
                    models=QWEN_MODELS,
                    model_mapping={
                        "qwen-max": "qwen-max",
                        "qwen-plus": "qwen-plus",
                        "doubao-pro-32k": "qwen-max",
                    },
                    priority=18,
                )

            if kling_key:
                results["kling"] = upsert_channel(
                    cur,
                    name="可灵 Kling",
                    channel_type=TYPE_KLING,
                    key=normalize_kling_key(kling_key),
                    base_url=KLING_BASE_URL,
                    models=KLING_MODELS,
                    model_mapping=KLING_VIDEO_MAP,
                    priority=22,
                )

            if seedance_key:
                results["seedance"] = upsert_channel(
                    cur,
                    name="火山引擎 Seedance 2.0",
                    channel_type=TYPE_DOUBAO_VIDEO,
                    key=normalize_seedance_key(seedance_key),
                    base_url="https://ark.cn-beijing.volces.com",
                    models=SEEDANCE_MODELS,
                    model_mapping=SEEDANCE_VIDEO_MAP,
                    priority=24,
                )

            conn.commit()
        print(json.dumps({"ok": True, "channels": results}, ensure_ascii=False))
    finally:
        conn.close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
