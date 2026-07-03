#!/usr/bin/env python3
"""Create or update AWS Bedrock channel (Bearer API key mode) in New API."""
from __future__ import annotations

import json
import os
import sys
import time
import urllib.error
import urllib.request

import pymysql

TYPE_AWS = 33
REGION = "ap-northeast-1"
CHANNEL_NAME = "AWS Bedrock Claude (Tokyo)"

# Studio-friendly aliases -> Bedrock model IDs (Japan CRIS profile)
MODELS = [
    "anthropic.claude-3-5-sonnet-20241022-v2:0",
    "jp.anthropic.claude-sonnet-4-5-20250929-v1:0",
    "anthropic.claude-3-5-haiku-20241022-v1:0",
]
MODEL_MAPPING = {
    "claude-sonnet-4-5": "jp.anthropic.claude-sonnet-4-5-20250929-v1:0",
    "claude-3-5-sonnet": "anthropic.claude-3-5-sonnet-20241022-v2:0",
    "claude-3-5-haiku": "anthropic.claude-3-5-haiku-20241022-v1:0",
}
OTHER_SETTINGS = json.dumps({"aws_key_type": "api_key"}, ensure_ascii=False)


def load_env() -> None:
    for path in ("/opt/spartdata-newapi/.env.mysql", "/tmp/bedrock-key.env"):
        if os.path.isfile(path):
            for line in open(path, encoding="utf-8"):
                line = line.strip()
                if line and "=" in line and not line.startswith("#"):
                    k, v = line.split("=", 1)
                    os.environ.setdefault(k.strip(), v.strip())


def connect():
    return pymysql.connect(
        host=os.environ.get("MYSQL_HOST", "127.0.0.1"),
        port=int(os.environ.get("MYSQL_PORT", "3307")),
        user=os.environ["MYSQL_USER"],
        password=os.environ["MYSQL_PASSWORD"],
        database=os.environ["MYSQL_DATABASE"],
        charset="utf8mb4",
        cursorclass=pymysql.cursors.DictCursor,
    )


def probe(token: str, model: str) -> dict:
    url = f"https://bedrock-runtime.{REGION}.amazonaws.com/model/{model}/converse"
    payload = json.dumps(
        {"messages": [{"role": "user", "content": [{"text": "ping"}]}], "inferenceConfig": {"maxTokens": 8}}
    ).encode()
    req = urllib.request.Request(
        url,
        data=payload,
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return {"ok": True, "http": resp.status, "model": model}
    except urllib.error.HTTPError as e:
        return {"ok": False, "http": e.code, "model": model, "error": e.read(400).decode()[:300]}
    except Exception as e:
        return {"ok": False, "model": model, "error": str(e)}


def main() -> int:
    load_env()
    token = os.environ.get("BEDROCK_BEARER_TOKEN", "").strip()
    if not token and len(sys.argv) > 1 and sys.argv[1] == "--file":
        token = open(sys.argv[2], encoding="utf-8").read().strip()
    if not token:
        print("Set BEDROCK_BEARER_TOKEN or pass --file <path>", file=sys.stderr)
        return 1

    channel_key = f"{token}|{REGION}"
    models_csv = ",".join(MODELS)
    mapping_json = json.dumps(MODEL_MAPPING, ensure_ascii=False)
    now = int(time.time())

    probes = [probe(token, m) for m in MODELS[:2]]

    conn = connect()
    try:
        with conn.cursor() as cur:
            cur.execute("SELECT id FROM channels WHERE name = %s LIMIT 1", (CHANNEL_NAME,))
            row = cur.fetchone()
            if row:
                cid = row["id"]
                cur.execute(
                    """
                    UPDATE channels SET
                      type=%s, `key`=%s, status=1, base_url='',
                      models=%s, model_mapping=%s, other=%s,
                      priority=26, weight=1, auto_ban=0
                    WHERE id=%s
                    """,
                    (TYPE_AWS, channel_key, models_csv, mapping_json, OTHER_SETTINGS, cid),
                )
            else:
                cur.execute(
                    """
                    INSERT INTO channels (
                      type, `key`, status, name, weight, created_time, base_url,
                      models, `group`, used_quota, model_mapping, other, priority, auto_ban
                    ) VALUES (%s, %s, 1, %s, 1, %s, '', %s, 'default', 0, %s, %s, 26, 0)
                    """,
                    (TYPE_AWS, channel_key, CHANNEL_NAME, now, models_csv, mapping_json, OTHER_SETTINGS),
                )
                cid = cur.lastrowid

            for model in list(MODELS) + list(MODEL_MAPPING.keys()):
                cur.execute(
                    "SELECT 1 FROM abilities WHERE channel_id=%s AND model=%s AND `group`='default' LIMIT 1",
                    (cid, model),
                )
                if not cur.fetchone():
                    cur.execute(
                        "INSERT INTO abilities (`group`, model, channel_id, enabled, priority, weight, tag) "
                        "VALUES ('default', %s, %s, 1, 0, 0, '')",
                        (model, cid),
                    )
            conn.commit()
    finally:
        conn.close()

    print(
        json.dumps(
            {"ok": True, "channel_id": cid, "name": CHANNEL_NAME, "region": REGION, "probes": probes},
            ensure_ascii=False,
            indent=2,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
