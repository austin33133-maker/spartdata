#!/usr/bin/env python3
"""Restore Seedance 2.0 channel models, mapping, and abilities."""
from __future__ import annotations

import json
import os
import time

import pymysql

CHANNEL_ID = 5
KLING_CHANNEL_ID = 4
BASE = "https://ark.cn-beijing.volces.com"
UPSTREAM = ["doubao-seedance-2-0-260128", "doubao-seedance-2-0-fast-260128"]
MAPPING = {
    "seedance-2": "doubao-seedance-2-0-260128",
    "seedance-2-fast": "doubao-seedance-2-0-fast-260128",
}
ALIASES = list(MAPPING.keys())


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
            cur.execute("SELECT LENGTH(`key`) kl FROM channels WHERE id=%s", (CHANNEL_ID,))
            row = cur.fetchone()
            if not row or not row["kl"]:
                raise SystemExit("Seedance channel key missing — re-enter ark key first")

            cur.execute(
                "UPDATE channels SET base_url=%s, models=%s, model_mapping=%s, status=1 WHERE id=%s",
                (BASE, ",".join(UPSTREAM), json.dumps(MAPPING, ensure_ascii=False), CHANNEL_ID),
            )

            # Remove wrong bindings on Kling channel
            for model in ALIASES:
                cur.execute(
                    "DELETE FROM abilities WHERE channel_id=%s AND model=%s",
                    (KLING_CHANNEL_ID, model),
                )

            # Remove stale 1.0-only ability if present
            cur.execute(
                "DELETE FROM abilities WHERE channel_id=%s AND model=%s",
                (CHANNEL_ID, "doubao-seedance-1-0-pro-250528"),
            )

            added = []
            for model in UPSTREAM + ALIASES:
                cur.execute(
                    "SELECT 1 FROM abilities WHERE channel_id=%s AND model=%s AND `group`='default' LIMIT 1",
                    (CHANNEL_ID, model),
                )
                if cur.fetchone():
                    cur.execute(
                        "UPDATE abilities SET enabled=1 WHERE channel_id=%s AND model=%s AND `group`='default'",
                        (CHANNEL_ID, model),
                    )
                    continue
                cur.execute(
                    "INSERT INTO abilities (`group`, model, channel_id, enabled, priority, weight, tag) "
                    "VALUES ('default', %s, %s, 1, 0, 0, '')",
                    (model, CHANNEL_ID),
                )
                added.append(model)

            conn.commit()

            cur.execute(
                "SELECT model FROM abilities WHERE channel_id=%s AND `group`='default' ORDER BY model",
                (CHANNEL_ID,),
            )
            abilities = [r["model"] for r in cur.fetchall()]
            cur.execute(
                "SELECT models, model_mapping FROM channels WHERE id=%s",
                (CHANNEL_ID,),
            )
            ch = cur.fetchone()

        print(
            json.dumps(
                {
                    "ok": True,
                    "channel_id": CHANNEL_ID,
                    "added_abilities": added,
                    "abilities": abilities,
                    "models": ch["models"],
                    "model_mapping": ch["model_mapping"],
                    "ts": int(time.time()),
                },
                ensure_ascii=False,
                indent=2,
            )
        )
    finally:
        conn.close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
