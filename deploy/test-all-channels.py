#!/usr/bin/env python3
"""End-to-end channel health check for Spart Data production."""
from __future__ import annotations

import json
import os
import urllib.error
import urllib.request

import pymysql

for line in open("/opt/spartdata-newapi/.env.mysql", encoding="utf-8"):
    line = line.strip()
    if line and "=" in line and not line.startswith("#"):
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip())

conn = pymysql.connect(
    host=os.environ.get("MYSQL_HOST", "127.0.0.1"),
    port=int(os.environ.get("MYSQL_PORT", "3307")),
    user=os.environ["MYSQL_USER"],
    password=os.environ["MYSQL_PASSWORD"],
    database=os.environ["MYSQL_DATABASE"],
    charset="utf8mb4",
    cursorclass=pymysql.cursors.DictCursor,
)


def post_json(url: str, payload: dict, headers: dict, timeout=25) -> dict:
    data = json.dumps(payload).encode()
    req = urllib.request.Request(
        url, data=data, headers={**headers, "Content-Type": "application/json"}, method="POST"
    )
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            body = resp.read(800).decode("utf-8", errors="replace")
            return {"ok": True, "http": resp.status, "body": body[:400]}
    except urllib.error.HTTPError as e:
        return {"ok": False, "http": e.code, "error": e.read(500).decode("utf-8", errors="replace")[:400]}
    except Exception as e:
        return {"ok": False, "error": str(e)}


def get_json(url: str, headers: dict, timeout=20) -> dict:
    req = urllib.request.Request(url, headers=headers, method="GET")
    try:
        with urllib.request.urlopen(req, timeout=timeout) as resp:
            return {"ok": True, "http": resp.status}
    except urllib.error.HTTPError as e:
        return {"ok": False, "http": e.code, "error": e.read(300).decode("utf-8", errors="replace")[:300]}
    except Exception as e:
        return {"ok": False, "error": str(e)}


results = []

with conn.cursor() as cur:
    cur.execute("SELECT id, name, type, status, base_url, `key`, response_time, models FROM channels ORDER BY id")
    channels = cur.fetchall()
conn.close()

for ch in channels:
    cid = ch["id"]
    name = ch["name"]
    status = ch["status"]
    key = (ch["key"] or "").strip()
    base = (ch["base_url"] or "").rstrip("/")
    t = ch["type"]
    row = {
        "id": cid,
        "name": name,
        "enabled": status == 1,
        "console_ms": ch.get("response_time"),
        "tests": {},
    }

    if status != 1:
        row["tests"]["note"] = "channel disabled — skipped"
        results.append(row)
        continue

    if not key:
        row["tests"]["note"] = "no key"
        results.append(row)
        continue

    if t == 1:  # OpenRouter
        row["tests"]["models"] = get_json(
            f"{base}/v1/models",
            {"Authorization": f"Bearer {key}", "HTTP-Referer": "https://www.spartdata.com"},
        )
        row["tests"]["chat_gpt4o"] = post_json(
            f"{base}/v1/chat/completions",
            {"model": "openai/gpt-4o", "messages": [{"role": "user", "content": "ping"}], "max_tokens": 5},
            {"Authorization": f"Bearer {key}", "HTTP-Referer": "https://www.spartdata.com"},
        )
        row["tests"]["chat_claude"] = post_json(
            f"{base}/v1/chat/completions",
            {"model": "anthropic/claude-sonnet-4", "messages": [{"role": "user", "content": "ping"}], "max_tokens": 5},
            {"Authorization": f"Bearer {key}", "HTTP-Referer": "https://www.spartdata.com"},
        )
    elif t == 43:  # DeepSeek
        row["tests"]["models"] = get_json(f"{base}/models", {"Authorization": f"Bearer {key}"})
        row["tests"]["chat"] = post_json(
            f"{base}/chat/completions",
            {"model": "deepseek-chat", "messages": [{"role": "user", "content": "ping"}], "max_tokens": 5},
            {"Authorization": f"Bearer {key}"},
        )
    elif t == 17:  # Qwen workspace
        qbase = f"{base}/compatible-mode/v1"
        row["tests"]["models"] = get_json(f"{qbase}/models", {"Authorization": f"Bearer {key}"})
        row["tests"]["chat"] = post_json(
            f"{qbase}/chat/completions",
            {"model": "qwen-max", "messages": [{"role": "user", "content": "ping"}], "max_tokens": 5},
            {"Authorization": f"Bearer {key}"},
        )
    elif t == 50:  # Kling
        if "," not in key:
            row["tests"]["note"] = "invalid key format — need AccessKey,SecretKey"
        else:
            ak, sk = key.split(",", 1)
            row["tests"]["probe"] = get_json(
                f"{base}/v1/models",
                {"Authorization": f"Bearer {ak}"},
            )
    elif t == 54:  # Seedance
        row["tests"]["models"] = get_json(
            f"{base}/api/v3/models",
            {"Authorization": f"Bearer {key}"},
        )
    elif t == 33:  # Bedrock
        if "|" in key:
            token, region = key.split("|", 1)
            row["tests"]["chat"] = post_json(
                f"https://bedrock-runtime.{region}.amazonaws.com/model/jp.anthropic.claude-sonnet-4-5-20250929-v1:0/converse",
                {"messages": [{"role": "user", "content": [{"text": "ping"}]}], "inferenceConfig": {"maxTokens": 5}},
                {"Authorization": f"Bearer {token}"},
            )

    results.append(row)

# Gateway public /v1/models without user key should 401
gw = get_json("https://www.spartdata.com/v1/models", {})
results.append({"id": "gw", "name": "Spart /v1/models (no token)", "tests": {"anonymous": gw}})

print(json.dumps({"channels": results}, ensure_ascii=False, indent=2))
