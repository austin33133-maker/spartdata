#!/usr/bin/env python3
"""Full upstream check: OpenRouter direct vs gateway for Claude/GPT/DeepSeek."""
import json
import os
import urllib.error
import urllib.request

import pymysql

MODELS_GATEWAY = [
    "claude-sonnet-4-6",
    "claude-opus-4-7",
    "gpt-5.5",
    "deepseek-v4-pro",
    "kimi-k2.6",
]
MODELS_OR_DIRECT = [
    "anthropic/claude-sonnet-4.6",
    "openai/gpt-4o",
    "deepseek/deepseek-v4-pro",
]


def load_env() -> None:
    for line in open("/opt/spartdata-newapi/.env.mysql", encoding="utf-8"):
        line = line.strip()
        if line and "=" in line and not line.startswith("#"):
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip())


def db():
    return pymysql.connect(
        host=os.environ.get("MYSQL_HOST", "127.0.0.1"),
        port=int(os.environ.get("MYSQL_PORT", "3307")),
        user=os.environ["MYSQL_USER"],
        password=os.environ["MYSQL_PASSWORD"],
        database=os.environ["MYSQL_DATABASE"],
        charset="utf8mb4",
        cursorclass=pymysql.cursors.DictCursor,
    )


def post(url: str, token: str, model: str, extra_headers: dict | None = None) -> dict:
    body = json.dumps(
        {"model": model, "messages": [{"role": "user", "content": "Reply: OK"}], "max_tokens": 8}
    ).encode()
    headers = {"Authorization": f"Bearer {token}", "Content-Type": "application/json"}
    if extra_headers:
        headers.update(extra_headers)
    req = urllib.request.Request(url, data=body, headers=headers, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=90) as resp:
            data = json.loads(resp.read().decode())
            content = data.get("choices", [{}])[0].get("message", {}).get("content", "")
            return {"ok": True, "status": resp.status, "model": model, "content": str(content)[:80]}
    except urllib.error.HTTPError as e:
        raw = e.read(600).decode("utf-8", errors="replace")
        err = raw
        try:
            err = json.loads(raw).get("error", {}).get("message", raw)[:200]
        except Exception:
            err = raw[:200]
        return {"ok": False, "status": e.code, "model": model, "error": err}


def main() -> int:
    load_env()
    conn = db()
    cur = conn.cursor()
    cur.execute("SELECT `key`, status, LENGTH(`key`) kl FROM channels WHERE name=%s", ("OpenRouter",))
    ch = cur.fetchone()
    cur.execute("SELECT `key` FROM tokens WHERE status=1 ORDER BY id DESC LIMIT 1")
    gw_tok = cur.fetchone()["key"]
    cur.execute("SELECT id, name, status, LENGTH(`key`) kl FROM channels ORDER BY id")
    channels = cur.fetchall()
    conn.close()

    or_key = ch["key"]
    report = {
        "openrouter": {"status": ch["status"], "key_len": ch["kl"], "key_prefix": or_key[:8] + "…" if or_key else None},
        "channels": channels,
        "gateway_tests": [post("http://127.0.0.1:3000/v1/chat/completions", gw_tok, m) for m in MODELS_GATEWAY],
        "openrouter_direct_tests": [
            post(
                "https://openrouter.ai/api/v1/chat/completions",
                or_key,
                m,
                {"HTTP-Referer": "https://www.spartdata.com", "X-Title": "SpartData"},
            )
            for m in MODELS_OR_DIRECT
        ],
    }
    print(json.dumps(report, ensure_ascii=False, indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
