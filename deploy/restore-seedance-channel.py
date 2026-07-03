#!/usr/bin/env python3
"""Restore Seedance channel: correct models, mapping, key from env, cleanup stray abilities."""
from __future__ import annotations

import glob
import json
import os
import re
import time

import pymysql

CHANNEL_ID = 5
BASE = "https://ark.cn-beijing.volces.com"
UPSTREAM = ["doubao-seedance-2-0-260128", "doubao-seedance-2-0-fast-260128"]
MAPPING = {
    "seedance-2": "doubao-seedance-2-0-260128",
    "seedance-2-fast": "doubao-seedance-2-0-fast-260128",
}
ALIASES = list(MAPPING.keys())
ARK_RE = re.compile(r"ark-[0-9a-fA-F-]{20,}")


def load_env() -> None:
    for line in open("/opt/spartdata-newapi/.env.mysql", encoding="utf-8"):
        line = line.strip()
        if line and "=" in line and not line.startswith("#"):
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())


def find_ark_key() -> str:
    for var in ("UPSTREAM_SEEDANCE_KEY", "ARK_API_KEY", "SEEDANCE_API_KEY"):
        val = os.environ.get(var, "").strip()
        if val.startswith("ark-"):
            return val
    for path in glob.glob("/opt/spartdata-newapi/*") + glob.glob("/opt/spartdata-web/.env*"):
        try:
            text = open(path, encoding="utf-8", errors="ignore").read()
        except OSError:
            continue
        for line in text.splitlines():
            line = line.strip()
            if not line or line.startswith("#"):
                continue
            if "=" in line:
                _, val = line.split("=", 1)
                val = val.strip().strip('"').strip("'")
                if val.startswith("ark-"):
                    return val
            m = ARK_RE.search(line)
            if m:
                return m.group(0)
    return ""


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
            cur.execute("SELECT `key`, LENGTH(`key`) kl, LEFT(`key`,4) p FROM channels WHERE id=%s", (CHANNEL_ID,))
            row = cur.fetchone() or {}
            current_key = (row.get("key") or "").strip()
            current_len = row.get("kl") or 0
            ark_key = find_ark_key()
            if not ark_key and current_key:
                m = ARK_RE.search(current_key)
                if m:
                    ark_key = m.group(0)

            updates = [BASE, ",".join(UPSTREAM), json.dumps(MAPPING, ensure_ascii=False)]
            sql = "UPDATE channels SET base_url=%s, models=%s, model_mapping=%s, status=1"
            if ark_key and (current_len != len(ark_key) or row.get("p") != "ark-" or current_key != ark_key):
                sql += ", `key`=%s"
                updates.append(ark_key)
            sql += " WHERE id=%s"
            updates.append(CHANNEL_ID)
            cur.execute(sql, tuple(updates))

            for bad in ("doubao-seedream-4-0-250828", "doubao-seedance-1-0-pro-250528"):
                cur.execute(
                    "DELETE FROM abilities WHERE channel_id=%s AND model=%s",
                    (CHANNEL_ID, bad),
                )

            for model in UPSTREAM + ALIASES:
                cur.execute(
                    "SELECT 1 FROM abilities WHERE channel_id=%s AND model=%s AND `group`='default' LIMIT 1",
                    (CHANNEL_ID, model),
                )
                if cur.fetchone():
                    continue
                cur.execute(
                    "INSERT INTO abilities (`group`, model, channel_id, enabled, priority, weight, tag) "
                    "VALUES ('default', %s, %s, 1, 0, 0, '')",
                    (model, CHANNEL_ID),
                )

            conn.commit()
            cur.execute("SELECT LENGTH(`key`) kl, LEFT(`key`,12) prefix, models, model_mapping FROM channels WHERE id=%s", (CHANNEL_ID,))
            ch = cur.fetchone()
            cur.execute("SELECT model FROM abilities WHERE channel_id=%s ORDER BY model", (CHANNEL_ID,))
            abilities = [r["model"] for r in cur.fetchall()]

        print(
            json.dumps(
                {
                    "ok": True,
                    "key_updated": bool(ark_key),
                    "key_len": ch["kl"],
                    "key_prefix": ch["prefix"],
                    "models": ch["models"],
                    "model_mapping": ch["model_mapping"],
                    "abilities": abilities,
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
