#!/usr/bin/env python3
"""Disable Bedrock channel (geo-blocked) and ensure Claude aliases route via OpenRouter."""
from __future__ import annotations

import json
import os

import pymysql

OPENROUTER = "OpenRouter"
BEDROCK = "AWS Bedrock Claude (Tokyo)"


def load_env() -> None:
    for line in open("/opt/spartdata-newapi/.env.mysql", encoding="utf-8"):
        line = line.strip()
        if line and "=" in line and not line.startswith("#"):
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())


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
    try:
        with conn.cursor() as cur:
            # Disable Bedrock — Anthropic blocks this account/region combo
            cur.execute(
                "UPDATE channels SET status=0, priority=0, weight=0 WHERE name=%s",
                (BEDROCK,),
            )

            cur.execute("SELECT id, model_mapping FROM channels WHERE name=%s LIMIT 1", (OPENROUTER,))
            row = cur.fetchone()
            if row:
                mapping = json.loads(row["model_mapping"] or "{}")
                mapping.update(
                    {
                        "claude-sonnet-4-5": "anthropic/claude-sonnet-4",
                        "claude-opus-4": "anthropic/claude-opus-4",
                        "claude-sonnet-4": "anthropic/claude-sonnet-4",
                        "claude-3-5-sonnet": "anthropic/claude-3.5-sonnet",
                    }
                )
                cur.execute(
                    "UPDATE channels SET priority=50, status=1, model_mapping=%s WHERE id=%s",
                    (json.dumps(mapping, ensure_ascii=False), row["id"]),
                )
            conn.commit()
            print(json.dumps({"ok": True, "bedrock": "disabled", "claude_via": "OpenRouter"}, ensure_ascii=False))
    finally:
        conn.close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
