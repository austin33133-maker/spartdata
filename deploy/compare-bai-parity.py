#!/usr/bin/env python3
"""Compare B.AI LLM catalog vs Spart flagship + suggest one-click OpenRouter parity."""
from __future__ import annotations

import json
import os
import re
import sys
from typing import Any

KEEP_NON_CHAT = re.compile(
    r"video|seedance|kling|flux|seedream|hailuo|vidu|wan-|gpt-image|gemini-image|qwen-image|image",
    re.I,
)
CHAT_LIKE = re.compile(
    r"gpt|claude|gemini|deepseek|grok|doubao|qwen|kimi|glm|minimax|moonshot|llama|mistral|o1|o3|ernie|spark|hunyuan|chat",
    re.I,
)
BAI_MODELS: list[dict[str, str]] = [
    {"id": "gpt-5-nano", "vendor": "OpenAI", "tier": "lite"},
    {"id": "gpt-5-mini", "vendor": "OpenAI", "tier": "lite"},
    {"id": "gpt-5.4-nano", "vendor": "OpenAI", "tier": "lite"},
    {"id": "gpt-5.4-mini", "vendor": "OpenAI", "tier": "lite"},
    {"id": "gpt-5.2", "vendor": "OpenAI", "tier": "flagship"},
    {"id": "gpt-5.4", "vendor": "OpenAI", "tier": "flagship"},
    {"id": "gpt-5.5", "vendor": "OpenAI", "tier": "flagship"},
    {"id": "gpt-5.5-instant", "vendor": "OpenAI", "tier": "flagship"},
    {"id": "gpt-5.4-pro", "vendor": "OpenAI", "tier": "pro"},
    {"id": "claude-haiku-4-5", "vendor": "Anthropic", "tier": "lite"},
    {"id": "claude-sonnet-4-5", "vendor": "Anthropic", "tier": "balanced"},
    {"id": "claude-sonnet-4-6", "vendor": "Anthropic", "tier": "balanced"},
    {"id": "claude-opus-4-5", "vendor": "Anthropic", "tier": "flagship"},
    {"id": "claude-opus-4-6", "vendor": "Anthropic", "tier": "flagship"},
    {"id": "claude-opus-4-7", "vendor": "Anthropic", "tier": "flagship"},
    {"id": "gemini-3-flash", "vendor": "Google", "tier": "lite"},
    {"id": "gemini-3.1-pro", "vendor": "Google", "tier": "flagship"},
    {"id": "deepseek-v3.2", "vendor": "DeepSeek", "tier": "balanced"},
    {"id": "deepseek-v4-pro", "vendor": "DeepSeek", "tier": "flagship"},
    {"id": "deepseek-v4-flash", "vendor": "DeepSeek", "tier": "lite"},
    {"id": "kimi-k2.5", "vendor": "Moonshot", "tier": "balanced"},
    {"id": "kimi-k2.6", "vendor": "Moonshot", "tier": "flagship"},
    {"id": "glm-5", "vendor": "Zhipu", "tier": "balanced"},
    {"id": "glm-5.1", "vendor": "Zhipu", "tier": "flagship"},
    {"id": "minimax-m2.5", "vendor": "MiniMax", "tier": "balanced"},
    {"id": "minimax-m2.7", "vendor": "MiniMax", "tier": "flagship"},
]

BAI_ID_SET = {m["id"] for m in BAI_MODELS}

# Studio 对外展示 — 12 文字 + 4 图 + 4 视频旗舰
CURATED_CHAT = [
    "gpt-5.5",
    "gpt-5.4",
    "gpt-5.4-pro",
    "claude-opus-4-7",
    "claude-sonnet-4-6",
    "gemini-3.1-pro",
    "gemini-3-flash",
    "deepseek-v4-pro",
    "deepseek-v4-flash",
    "kimi-k2.6",
    "glm-5.1",
    "minimax-m2.7",
]
CURATED_IMAGE = ["flux-2-pro", "gpt-image-1", "seedream-45", "qwen-image"]
CURATED_VIDEO = ["seedance-2", "kling-3", "hailuo-2", "vidu-q2"]
CURATED_ID_SET = set(CURATED_CHAT + CURATED_IMAGE + CURATED_VIDEO)

# Spart Studio text catalog (what we expose today).
SPART_CHAT = [
    "doubao-pro-32k",
    "qwen-max",
    "deepseek-chat",
    "gpt-o3",
    "gpt-4o",
    "claude-opus-4",
    "claude-sonnet-4",
    "gemini-2.5-pro",
    "grok-3",
]

SPART_IMAGE = [
    "flux-2-pro",
    "gpt-image-1",
    "gemini-image",
    "seedream-45",
    "seedream-40",
    "qwen-image",
]

SPART_VIDEO = [
    "seedance-2",
    "seedance-2-fast",
    "kling-3",
    "kling-v2-6",
    "hailuo-2",
    "vidu-q2",
    "wan-2.2",
]

# One-click parity: B.AI id -> OpenRouter upstream (apply via OpenRouter channel mapping).
BAI_TO_OPENROUTER: dict[str, str] = {
    "gpt-5-nano": "openai/gpt-5-nano",
    "gpt-5-mini": "openai/gpt-5-mini",
    "gpt-5.4-nano": "openai/gpt-5.4-nano",
    "gpt-5.4-mini": "openai/gpt-5.4-mini",
    "gpt-5.2": "openai/gpt-5.2",
    "gpt-5.4": "openai/gpt-5.4",
    "gpt-5.5": "openai/gpt-5.5",
    "gpt-5.5-instant": "openai/gpt-5.5-instant",
    "gpt-5.4-pro": "openai/gpt-5.4-pro",
    "claude-haiku-4-5": "anthropic/claude-haiku-4.5",
    "claude-sonnet-4-5": "anthropic/claude-sonnet-4.5",
    "claude-sonnet-4-6": "anthropic/claude-sonnet-4.6",
    "claude-opus-4-5": "anthropic/claude-opus-4.5",
    "claude-opus-4-6": "anthropic/claude-opus-4.6",
    "claude-opus-4-7": "anthropic/claude-opus-4.7",
    "gemini-3-flash": "google/gemini-3-flash-preview",
    "gemini-3.1-pro": "google/gemini-3.1-pro-preview",
    "deepseek-v3.2": "deepseek/deepseek-v3.2",
    "deepseek-v4-pro": "deepseek/deepseek-v4-pro",
    "deepseek-v4-flash": "deepseek/deepseek-v4-flash",
    "kimi-k2.5": "moonshotai/kimi-k2.5",
    "kimi-k2.6": "moonshotai/kimi-k2.6",
    "glm-5": "z-ai/glm-5",
    "glm-5.1": "z-ai/glm-5.1",
    "minimax-m2.5": "minimax/minimax-m2.5",
    "minimax-m2.7": "minimax/minimax-m2.7",
}

# Closest Spart alias when we don't expose the exact B.AI sku (generation downgrade / upgrade).
BAI_TO_SPART_PROXY: dict[str, str | None] = {
    "gpt-5-nano": "gpt-4o",
    "gpt-5-mini": "gpt-4o",
    "gpt-5.4-nano": "gpt-4o",
    "gpt-5.4-mini": "gpt-4o",
    "gpt-5.2": "gpt-4o",
    "gpt-5.4": "gpt-o3",
    "gpt-5.5": "gpt-o3",
    "gpt-5.5-instant": "gpt-o3",
    "gpt-5.4-pro": "gpt-o3",
    "claude-haiku-4-5": "claude-sonnet-4",
    "claude-sonnet-4-5": "claude-sonnet-4",
    "claude-sonnet-4-6": "claude-sonnet-4",
    "claude-opus-4-5": "claude-opus-4",
    "claude-opus-4-6": "claude-opus-4",
    "claude-opus-4-7": "claude-opus-4",
    "gemini-3-flash": "gemini-2.5-pro",
    "gemini-3.1-pro": "gemini-2.5-pro",
    "deepseek-v3.2": "deepseek-chat",
    "deepseek-v4-pro": "deepseek-chat",
    "deepseek-v4-flash": "deepseek-chat",
    "kimi-k2.5": None,
    "kimi-k2.6": None,
    "glm-5": None,
    "glm-5.1": None,
    "minimax-m2.5": None,
    "minimax-m2.7": None,
}


def is_prunable_chat(model: str) -> bool:
    if model in CURATED_ID_SET:
        return False
    if KEEP_NON_CHAT.search(model):
        return True
    return bool(CHAT_LIKE.search(model))


def load_env() -> None:
    for path in ("/opt/spartdata-newapi/.env.mysql",):
        if os.path.isfile(path):
            for line in open(path, encoding="utf-8"):
                line = line.strip()
                if line and "=" in line and not line.startswith("#"):
                    k, v = line.split("=", 1)
                    os.environ.setdefault(k.strip(), v.strip())


def db_connect():
    import pymysql

    load_env()
    return pymysql.connect(
        host=os.environ.get("MYSQL_HOST", "127.0.0.1"),
        port=int(os.environ.get("MYSQL_PORT", "3307")),
        user=os.environ["MYSQL_USER"],
        password=os.environ["MYSQL_PASSWORD"],
        database=os.environ["MYSQL_DATABASE"],
        charset="utf8mb4",
        cursorclass=pymysql.cursors.DictCursor,
    )


def load_abilities() -> list[str]:
    try:
        import pymysql  # noqa: F401
    except ImportError:
        return []

    if not os.environ.get("MYSQL_PASSWORD"):
        load_env()
    if not os.environ.get("MYSQL_PASSWORD"):
        return []

    conn = db_connect()
    cur = conn.cursor()
    cur.execute(
        "SELECT DISTINCT model FROM abilities WHERE enabled=1 AND `group`='default' ORDER BY model"
    )
    rows = [r["model"] for r in cur.fetchall()]
    conn.close()
    return rows


def main() -> int:
    apply = "--apply" in sys.argv
    bai_only = "--bai-only" in sys.argv
    abilities = load_abilities()

    wired_bai = [m for m in CURATED_CHAT if m in abilities]
    missing_bai = [m for m in CURATED_CHAT if m not in abilities]

    report: dict[str, Any] = {
        "curated_chat": len(CURATED_CHAT),
        "curated_image": CURATED_IMAGE,
        "curated_video": CURATED_VIDEO,
        "chat_wired_in_gateway": len(wired_bai),
        "chat_missing_in_gateway": len(missing_bai),
        "chat_missing_ids": missing_bai,
        "chat_wired_list": wired_bai,
    }

    if apply:
        report["apply"] = apply_bai_parity()
    if bai_only:
        report["prune"] = prune_non_bai_chat()
    if not apply and not bai_only:
        report["hint"] = "Run with --apply [--bai-only] on server"

    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 0


def apply_bai_parity() -> dict[str, Any]:
    conn = db_connect()
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT id, models, model_mapping FROM channels WHERE name=%s LIMIT 1", ("OpenRouter",))
            row = cur.fetchone()
            if not row:
                return {"ok": False, "error": "OpenRouter channel not found"}

            mapping = json.loads(row["model_mapping"] or "{}")
            models = [m.strip() for m in (row["models"] or "").split(",") if m.strip()]
            added_models = 0
            added_abilities = 0
            enabled_bai = 0

            for bai_id, upstream in BAI_TO_OPENROUTER.items():
                mapping[bai_id] = upstream
                if upstream not in models:
                    models.append(upstream)
                    added_models += 1
                enabled = 1 if bai_id in CURATED_ID_SET else 0
                tag = "curated-flagship" if enabled else "bai-mapping-only"
                cur.execute(
                    "SELECT 1 FROM abilities WHERE channel_id=%s AND model=%s AND `group`='default' LIMIT 1",
                    (row["id"], bai_id),
                )
                if not cur.fetchone():
                    cur.execute(
                        "INSERT INTO abilities (`group`, model, channel_id, enabled, priority, weight, tag) "
                        "VALUES ('default', %s, %s, %s, 0, 0, %s)",
                        (bai_id, row["id"], enabled, tag),
                    )
                    if enabled:
                        added_abilities += 1
                else:
                    cur.execute(
                        "UPDATE abilities SET enabled=%s, tag=%s "
                        "WHERE channel_id=%s AND model=%s AND `group`='default'",
                        (enabled, tag, row["id"], bai_id),
                    )
                    if enabled:
                        enabled_bai += cur.rowcount

            cur.execute(
                "UPDATE channels SET models=%s, model_mapping=%s WHERE id=%s",
                (",".join(models), json.dumps(mapping, ensure_ascii=False), row["id"]),
            )
            conn.commit()
            return {
                "ok": True,
                "channel_id": row["id"],
                "curated_enabled": len(CURATED_CHAT),
                "mapping_total": len(BAI_TO_OPENROUTER),
                "upstream_models_added": added_models,
                "abilities_added": added_abilities,
                "abilities_reenabled": enabled_bai,
            }
    finally:
        conn.close()


def prune_non_bai_chat() -> dict[str, Any]:
    conn = db_connect()
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT model, channel_id FROM abilities WHERE `group`='default' AND enabled=1")
            disabled: list[str] = []
            for row in cur.fetchall():
                if not is_prunable_chat(row["model"]):
                    continue
                cur.execute(
                    "UPDATE abilities SET enabled=0 "
                    "WHERE channel_id=%s AND model=%s AND `group`='default'",
                    (row["channel_id"], row["model"]),
                )
                disabled.append(row["model"])
            conn.commit()
            return {
                "ok": True,
                "disabled_count": len(disabled),
                "disabled_models": sorted(set(disabled)),
            }
    finally:
        conn.close()


if __name__ == "__main__":
    raise SystemExit(main())
