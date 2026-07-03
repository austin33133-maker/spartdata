#!/usr/bin/env python3
"""Deploy premium text / image / video model catalog across New API channels."""
from __future__ import annotations

import json
import os
import time
from typing import Any

import pymysql

# --- OpenRouter: GPT / Claude / Gemini / x.ai + top image models ---
OPENROUTER_NAME = "OpenRouter"
OPENROUTER_UPSTREAM = [
    # Text — flagship
    "openai/gpt-4o",
    "openai/o1",
    "openai/o3-mini",
    "openai/o3",
    "anthropic/claude-opus-4",
    "anthropic/claude-sonnet-4",
    "anthropic/claude-3.5-sonnet",
    "google/gemini-2.5-pro-preview-05-06",
    "google/gemini-2.5-flash-preview-05-20",
    "x-ai/grok-3-beta",
    "x-ai/grok-2-1212",
    # Image — flagship
    "black-forest-labs/flux.2-pro",
    "black-forest-labs/flux-1.1-pro",
    "openai/gpt-image-1",
    "google/gemini-2.0-flash-preview-image-generation",
    # Keep useful free / fallback
    "openrouter/free",
    "deepseek/deepseek-chat",
]
OPENROUTER_MAPPING = {
    # Text aliases (Studio / API friendly)
    "gpt-4o": "openai/gpt-4o",
    "gpt-o1": "openai/o1",
    "gpt-o3": "openai/o3",
    "gpt-o3-mini": "openai/o3-mini",
    "claude-opus-4": "anthropic/claude-opus-4",
    "claude-sonnet-4": "anthropic/claude-sonnet-4",
    "claude-3-5-sonnet": "anthropic/claude-3.5-sonnet",
    "gemini-2.5-pro": "google/gemini-2.5-pro-preview-05-06",
    "gemini-2.5-flash": "google/gemini-2.5-flash-preview-05-20",
    "grok-3": "x-ai/grok-3-beta",
    "grok-2": "x-ai/grok-2-1212",
    # Image aliases
    "flux-2-pro": "black-forest-labs/flux.2-pro",
    "flux-1.1-pro": "black-forest-labs/flux-1.1-pro",
    "gpt-image-1": "openai/gpt-image-1",
    "gemini-image": "google/gemini-2.0-flash-preview-image-generation",
}

# --- AWS Bedrock Tokyo: highest Claude tier ---
BEDROCK_NAME = "AWS Bedrock Claude (Tokyo)"
BEDROCK_UPSTREAM = [
    "jp.anthropic.claude-sonnet-4-5-20250929-v1:0",
    "anthropic.claude-3-5-sonnet-20241022-v2:0",
    "anthropic.claude-3-5-haiku-20241022-v1:0",
]
BEDROCK_MAPPING = {
    "claude-sonnet-4-5": "jp.anthropic.claude-sonnet-4-5-20250929-v1:0",
    "claude-3-5-sonnet": "anthropic.claude-3-5-sonnet-20241022-v2:0",
    "claude-3-5-haiku": "anthropic.claude-3-5-haiku-20241022-v1:0",
}

# --- Video: direct upstream channels (already configured) ---
VIDEO_CHANNELS = {
    "可灵 Kling": {
        "mapping": {
            "kling-3": "kling-v2-master",
            "kling-v2-6": "kling-v2-1-master",
        },
    },
    "火山引擎 Seedance 2.0": {
        "mapping": {
            "seedance-2": "doubao-seedance-2-0-260128",
            "seedance-2-fast": "doubao-seedance-2-0-fast-260128",
        },
    },
}

# --- Qwen: text + image aliases on DashScope ---
QWEN_NAME = "通义千问 DashScope"
QWEN_MAPPING = {
    "qwen-max": "qwen-max",
    "doubao-pro-32k": "qwen-max",
    "deepseek-chat": "deepseek-chat",
    "qwen-image": "qwen-image-max",
    "wan-2.2": "wan2.7-image",
}


def load_env() -> None:
    for path in ("/opt/spartdata-newapi/.env.mysql",):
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


def parse_mapping(raw: Any) -> dict[str, str]:
    if not raw:
        return {}
    if isinstance(raw, dict):
        return {str(k): str(v) for k, v in raw.items()}
    text = str(raw).strip()
    if not text:
        return {}
    try:
        data = json.loads(text)
        return {str(k): str(v) for k, v in data.items()} if isinstance(data, dict) else {}
    except json.JSONDecodeError:
        return {}


def merge_models(existing_csv: str, upstream: list[str]) -> list[str]:
    models = [m.strip() for m in (existing_csv or "").split(",") if m.strip()]
    seen = set(models)
    for m in upstream:
        if m not in seen:
            models.append(m)
            seen.add(m)
    return models


def sync_abilities(cur: pymysql.cursors.DictCursor, channel_id: int, models: list[str]) -> int:
    added = 0
    for model in models:
        cur.execute(
            "SELECT 1 FROM abilities WHERE channel_id=%s AND model=%s AND `group`='default' LIMIT 1",
            (channel_id, model),
        )
        if cur.fetchone():
            continue
        cur.execute(
            "INSERT INTO abilities (`group`, model, channel_id, enabled, priority, weight, tag) "
            "VALUES ('default', %s, %s, 1, 0, 0, '')",
            (model, channel_id),
        )
        added += 1
    return added


def update_channel(
    cur: pymysql.cursors.DictCursor,
    name: str,
    upstream: list[str],
    mapping: dict[str, str],
    *,
    merge_existing: bool = True,
) -> dict[str, Any] | None:
    cur.execute("SELECT id, models, model_mapping FROM channels WHERE name=%s LIMIT 1", (name,))
    row = cur.fetchone()
    if not row:
        return None

    cid = row["id"]
    models = merge_models(row["models"] or "", upstream) if merge_existing else list(upstream)
    merged_map = parse_mapping(row.get("model_mapping"))
    merged_map.update(mapping)

    cur.execute(
        "UPDATE channels SET models=%s, model_mapping=%s WHERE id=%s",
        (",".join(models), json.dumps(merged_map, ensure_ascii=False), cid),
    )
    all_abilities = list(dict.fromkeys(models + list(merged_map.keys())))
    added = sync_abilities(cur, cid, all_abilities)
    return {
        "channel_id": cid,
        "name": name,
        "upstream_added": len(models) - len([m for m in (row["models"] or "").split(",") if m.strip()]),
        "mapping_count": len(merged_map),
        "abilities_added": added,
    }


def main() -> int:
    load_env()
    conn = connect()
    results: list[dict[str, Any]] = []
    try:
        with conn.cursor() as cur:
            for item in (
                update_channel(cur, OPENROUTER_NAME, OPENROUTER_UPSTREAM, OPENROUTER_MAPPING),
                update_channel(cur, BEDROCK_NAME, BEDROCK_UPSTREAM, BEDROCK_MAPPING),
                update_channel(cur, QWEN_NAME, [], QWEN_MAPPING),
            ):
                if item:
                    results.append(item)

            for ch_name, cfg in VIDEO_CHANNELS.items():
                item = update_channel(cur, ch_name, [], cfg["mapping"])
                if item:
                    results.append(item)

            conn.commit()
    finally:
        conn.close()

    print(json.dumps({"ok": True, "updated": results, "ts": int(time.time())}, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
