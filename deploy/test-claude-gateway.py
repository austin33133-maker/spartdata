#!/usr/bin/env python3
"""Verify Claude models work via Spart gateway + OpenRouter channel."""
import json
import os
import urllib.error
import urllib.request

import pymysql

MODELS = [
    "claude-sonnet-4-6",
    "claude-opus-4-7",
    "gpt-5.5",
    "gemini-3.1-pro",
]


def load_env() -> None:
    for line in open("/opt/spartdata-newapi/.env.mysql", encoding="utf-8"):
        line = line.strip()
        if line and "=" in line and not line.startswith("#"):
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())


def gateway_token() -> str:
    conn = pymysql.connect(
        host=os.environ.get("MYSQL_HOST", "127.0.0.1"),
        port=int(os.environ.get("MYSQL_PORT", "3307")),
        user=os.environ["MYSQL_USER"],
        password=os.environ["MYSQL_PASSWORD"],
        database=os.environ["MYSQL_DATABASE"],
        charset="utf8mb4",
        cursorclass=pymysql.cursors.DictCursor,
    )
    cur = conn.cursor()
    cur.execute("SELECT `key` FROM tokens WHERE status=1 ORDER BY id DESC LIMIT 1")
    tok = cur.fetchone()["key"]
    cur.execute(
        "SELECT id, name, status, LENGTH(`key`) kl, model_mapping "
        "FROM channels WHERE name=%s LIMIT 1",
        ("OpenRouter",),
    )
    ch = cur.fetchone()
    cur.execute(
        "SELECT model, enabled FROM abilities WHERE channel_id=%s AND model IN %s AND `group`='default'",
        (ch["id"], tuple(MODELS)),
    )
    abilities = {r["model"]: r["enabled"] for r in cur.fetchall()}
    conn.close()
    mapping = json.loads(ch.get("model_mapping") or "{}")
    return tok, ch, abilities, mapping


def chat(model: str, token: str, base: str = "http://127.0.0.1:3000") -> dict:
    body = json.dumps(
        {"model": model, "messages": [{"role": "user", "content": "Reply with exactly: OK"}], "max_tokens": 16}
    ).encode()
    req = urllib.request.Request(
        f"{base}/v1/chat/completions",
        data=body,
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=90) as resp:
            data = json.loads(resp.read().decode())
            msg = data.get("choices", [{}])[0].get("message", {})
            content = msg.get("content") or data.get("content") or data.get("text") or ""
            return {"ok": True, "status": resp.status, "model": model, "content": str(content)[:120]}
    except urllib.error.HTTPError as e:
        raw = e.read(800).decode("utf-8", errors="replace")
        return {"ok": False, "status": e.code, "model": model, "error": raw[:500]}


def main() -> int:
    load_env()
    token, channel, abilities, mapping = gateway_token()
    tests = [chat(m, token) for m in MODELS]
    print(
        json.dumps(
            {
                "openrouter_channel": {
                    "id": channel["id"],
                    "status": channel["status"],
                    "key_len": channel["kl"],
                    "has_key": bool(channel["kl"]),
                },
                "claude_mapping": {
                    m: mapping.get(m) for m in MODELS if m.startswith("claude")
                },
                "abilities_enabled": abilities,
                "tests": tests,
            },
            ensure_ascii=False,
            indent=2,
        )
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
