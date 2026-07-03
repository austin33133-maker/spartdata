#!/usr/bin/env python3
"""Register Flux image models on the OpenRouter channel for Studio + showcase generation."""
from __future__ import annotations

import json
import os

import pymysql

UPSTREAM_MODELS = [
    "black-forest-labs/flux.2-pro",
    "black-forest-labs/flux-schnell",
]
STUDIO_ALIASES = {
    "flux-2-pro": "black-forest-labs/flux.2-pro",
    "flux-schnell": "black-forest-labs/flux-schnell",
}


def load_mysql_env() -> None:
    path = "/opt/spartdata-newapi/.env.mysql"
    if os.path.isfile(path):
        for line in open(path, encoding="utf-8"):
            line = line.strip()
            if line and "=" in line and not line.startswith("#"):
                k, v = line.split("=", 1)
                os.environ.setdefault(k.strip(), v.strip())


def main() -> int:
    load_mysql_env()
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
            cur.execute("SELECT id, models, model_mapping FROM channels WHERE status=1 ORDER BY id LIMIT 1")
            channel = cur.fetchone()
            if not channel:
                raise SystemExit("No active channel found")

            channel_id = channel["id"]
            models = [m.strip() for m in (channel["models"] or "").split(",") if m.strip()]
            added_models: list[str] = []
            for model in UPSTREAM_MODELS:
                if model not in models:
                    models.append(model)
                    added_models.append(model)

            mapping: dict[str, str] = {}
            raw_mapping = channel.get("model_mapping") or ""
            if raw_mapping.strip():
                try:
                    mapping = json.loads(raw_mapping)
                except json.JSONDecodeError:
                    mapping = {}
            for alias, upstream in STUDIO_ALIASES.items():
                mapping[alias] = upstream

            cur.execute(
                "UPDATE channels SET models = %s, model_mapping = %s WHERE id = %s",
                (",".join(models), json.dumps(mapping, ensure_ascii=False), channel_id),
            )

            added_abilities = 0
            for model in UPSTREAM_MODELS + list(STUDIO_ALIASES.keys()):
                cur.execute(
                    "SELECT 1 FROM abilities WHERE channel_id = %s AND model = %s AND `group` = 'default' LIMIT 1",
                    (channel_id, model),
                )
                if cur.fetchone():
                    continue
                cur.execute(
                    "INSERT INTO abilities (`group`, model, channel_id, enabled, priority, weight, tag) "
                    "VALUES ('default', %s, %s, 1, 0, 0, '')",
                    (model, channel_id),
                )
                added_abilities += 1

            conn.commit()
            print(f"channel={channel_id} added_models={added_models}")
            print(f"model_mapping={json.dumps(mapping, ensure_ascii=False)}")
            print(f"added_abilities={added_abilities}")
    finally:
        conn.close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
