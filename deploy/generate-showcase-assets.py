#!/usr/bin/env python3
"""Batch-generate showcase images — Qwen DashScope (default) or OpenRouter."""
from __future__ import annotations

import argparse
import base64
import json
import os
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_JSON = ROOT / "data" / "showcase.json"
DEFAULT_PROMPTS = ROOT / "data" / "showcase-prompts.json"
DEFAULT_OUT = Path("/opt/spartdata-web/public/showcase")

QWEN_API = os.environ.get(
    "DASHSCOPE_BASE_URL", "https://dashscope.aliyuncs.com/api/v1"
).rstrip("/")
QWEN_IMAGE_URL = f"{QWEN_API}/services/aigc/multimodal-generation/generation"
QWEN_MODEL = os.environ.get("SHOWCASE_QWEN_MODEL", "qwen-image-plus")
OPENROUTER_IMAGES = "https://openrouter.ai/api/v1/images"
OPENROUTER_DEFAULT = os.environ.get("SHOWCASE_MODEL", "black-forest-labs/flux.2-pro")

STUDIO_MODEL_MAP = {
    "flux-2-pro": "black-forest-labs/flux.2-pro",
    "qwen-image": "qwen-image-plus",
}


def load_env(path: str) -> None:
    if not os.path.isfile(path):
        return
    for line in open(path, encoding="utf-8"):
        line = line.strip()
        if line and "=" in line and not line.startswith("#"):
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def mysql_connect():
    import pymysql

    for path in ("/opt/spartdata-newapi/.env.mysql", str(ROOT / ".env.local")):
        load_env(path)
    return pymysql.connect(
        host=os.environ.get("MYSQL_HOST", "127.0.0.1"),
        port=int(os.environ.get("MYSQL_PORT", "3307")),
        user=os.environ["MYSQL_USER"],
        password=os.environ["MYSQL_PASSWORD"],
        database=os.environ["MYSQL_DATABASE"],
        charset="utf8mb4",
    )


def pick_qwen_key() -> str:
    for key in ("DASHSCOPE_API_KEY", "UPSTREAM_QWEN_KEY", "QWEN_API_KEY", "SHOWCASE_API_KEY"):
        val = os.environ.get(key, "").strip()
        if val:
            return val
    for path in (
        "/opt/spartdata-web/.env.local",
        "/opt/spartdata-web/.env.production",
        "/opt/spartdata-newapi/.env",
    ):
        load_env(path)
    for key in ("DASHSCOPE_API_KEY", "UPSTREAM_QWEN_KEY", "QWEN_API_KEY", "SHOWCASE_API_KEY"):
        val = os.environ.get(key, "").strip()
        if val:
            return val
    try:
        conn = mysql_connect()
        try:
            with conn.cursor() as cur:
                cur.execute(
                    "SELECT `key` FROM channels WHERE (id=3 OR name LIKE '%千问%' OR name LIKE '%DashScope%') "
                    "AND status=1 ORDER BY id ASC LIMIT 1"
                )
                row = cur.fetchone()
                if row and row[0]:
                    return row[0].strip()
        finally:
            conn.close()
    except Exception as exc:
        print(f"  warn: MySQL qwen key: {exc}", file=sys.stderr)
    raise SystemExit("Missing Qwen/DashScope API key")


def pick_openrouter_key() -> str:
    for key in ("OPENROUTER_API_KEY", "SHOWCASE_API_KEY", "SPART_API_KEY"):
        val = os.environ.get(key, "").strip()
        if val:
            return val
    for path in ("/opt/spartdata-web/.env.local", "/opt/spartdata-newapi/.env"):
        load_env(path)
    for key in ("OPENROUTER_API_KEY", "SHOWCASE_API_KEY", "SPART_API_KEY"):
        val = os.environ.get(key, "").strip()
        if val:
            return val
    raise SystemExit("Missing OpenRouter API key")


def size_from_params(params: dict) -> str:
    w = int(params.get("width", 1024))
    h = int(params.get("height", 1024))
    w = max(512, min(2048, w))
    h = max(512, min(2048, h))
    return f"{w}*{h}"


def aspect_ratio_from_params(params: dict) -> str:
    w = int(params.get("width", 1024))
    h = int(params.get("height", 1024))
    if w == h:
        return "1:1"
    if h > w:
        ratio = w / h
        if ratio <= 0.58:
            return "9:16"
        if ratio <= 0.68:
            return "2:3"
        return "3:4"
    return "4:3"


def download_url(url: str) -> bytes:
    with urllib.request.urlopen(url, timeout=180) as resp:
        return resp.read()


def generate_qwen(api_key: str, prompt: str, params: dict, model: str, negative: str = "") -> bytes:
    payload = {
        "model": model,
        "input": {
            "messages": [
                {
                    "role": "user",
                    "content": [{"text": prompt}],
                }
            ]
        },
        "parameters": {
            "negative_prompt": negative or "低质量, 模糊, 水印, 文字, 畸形",
            "prompt_extend": True,
            "watermark": False,
            "size": size_from_params(params),
        },
    }
    req = urllib.request.Request(
        QWEN_IMAGE_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=300) as resp:
            data = json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        body = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Qwen HTTP {exc.code}: {body[:500]}") from exc

    if data.get("code"):
        raise RuntimeError(f"Qwen error {data.get('code')}: {data.get('message', data)[:300]}")

    choices = (data.get("output") or {}).get("choices") or []
    for choice in choices:
        content = (choice.get("message") or {}).get("content") or []
        for part in content:
            if part.get("image"):
                return download_url(part["image"])
            if part.get("url"):
                return download_url(part["url"])

    # legacy async-style output
    results = (data.get("output") or {}).get("results") or []
    for item in results:
        url = item.get("url")
        if url:
            return download_url(url)

    raise RuntimeError(f"No image in Qwen response: {json.dumps(data)[:400]}")


def generate_openrouter(api_key: str, model: str, prompt: str, params: dict, default_model: str) -> bytes:
    upstream = STUDIO_MODEL_MAP.get(model, default_model)
    aspect_ratio = aspect_ratio_from_params(params)
    payload = json.dumps(
        {
            "model": upstream,
            "prompt": prompt,
            "n": 1,
            "aspect_ratio": aspect_ratio,
            "output_format": "png",
        }
    ).encode("utf-8")
    req = urllib.request.Request(
        OPENROUTER_IMAGES,
        data=payload,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://www.spartdata.com",
            "X-Title": "Spart Showcase Generator",
        },
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=240) as resp:
        data = json.loads(resp.read().decode("utf-8"))
    item = (data.get("data") or [{}])[0]
    if item.get("b64_json"):
        return base64.b64decode(item["b64_json"])
    url = item.get("url")
    if url:
        return download_url(url)
    raise RuntimeError(f"No image in OpenRouter response: {json.dumps(data)[:400]}")


def resolve_prompt(entry: dict, prompt_map: dict, suffix: str) -> str:
    item_id = entry["id"]
    if item_id in prompt_map:
        base = prompt_map[item_id]
    else:
        params = entry.get("params") or {}
        base = params.get("prompt") or entry.get("title", "")
    return f"{base}{suffix}" if suffix and suffix not in base else base


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate Spart showcase assets")
    parser.add_argument("--json", default=str(DEFAULT_JSON))
    parser.add_argument("--prompts", default=str(DEFAULT_PROMPTS))
    parser.add_argument("--out", default=str(DEFAULT_OUT))
    parser.add_argument("--provider", choices=("qwen", "openrouter"), default="qwen")
    parser.add_argument("--model", default="")
    parser.add_argument("--ids", default="", help="Comma-separated showcase ids (default: all missing)")
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--limit", type=int, default=0)
    parser.add_argument("--sleep", type=float, default=1.5)
    parser.add_argument("--workers", type=int, default=1, help="Sequential batches; keep 1 for Qwen rate limits")
    args = parser.parse_args()

    if args.provider == "qwen":
        api_key = pick_qwen_key()
        model = args.model or QWEN_MODEL
        print(f"Provider: Qwen DashScope model={model}")
    else:
        api_key = pick_openrouter_key()
        model = args.model or OPENROUTER_DEFAULT
        print(f"Provider: OpenRouter model={model}")

    catalog = json.loads(Path(args.json).read_text(encoding="utf-8"))
    items = catalog.get("items") or []

    prompt_cfg = {}
    suffix = ""
    if Path(args.prompts).is_file():
        raw = json.loads(Path(args.prompts).read_text(encoding="utf-8"))
        prompt_cfg = raw.get("items") or {}
        suffix = raw.get("quality_suffix") or ""
        if not args.model and raw.get("model"):
            model = raw["model"]

    out_dir = Path(args.out)
    out_dir.mkdir(parents=True, exist_ok=True)

    wanted = {x.strip() for x in args.ids.split(",") if x.strip()}
    done = 0
    failed = 0

    for entry in items:
        item_id = entry["id"]
        if wanted and item_id not in wanted:
            continue
        out_path = out_dir / f"{item_id}.png"
        if out_path.exists() and not args.force:
            print(f"  skip {item_id} (exists)")
            continue

        params = entry.get("params") or {}
        prompt = resolve_prompt(entry, prompt_cfg, suffix)
        negative = params.get("negative") or ""

        print(f"  gen {item_id} size={size_from_params(params)}")
        try:
            if args.provider == "qwen":
                raw_bytes = generate_qwen(api_key, prompt, params, model, negative)
            else:
                raw_bytes = generate_openrouter(
                    api_key, entry.get("modelId") or model, prompt, params, model
                )
            out_path.write_bytes(raw_bytes)
            print(f"  ok  {out_path} ({len(raw_bytes)} bytes)")
            done += 1
        except (urllib.error.HTTPError, urllib.error.URLError, RuntimeError) as exc:
            print(f"  FAIL {item_id}: {exc}", file=sys.stderr)
            fb = entry.get("fallbackImageUrl")
            if fb:
                try:
                    raw_bytes = download_url(fb)
                    out_path.write_bytes(raw_bytes)
                    print(f"  ok  {out_path} (fallback {len(raw_bytes)} bytes)")
                    done += 1
                except Exception as fb_exc:
                    print(f"  FAIL fallback {item_id}: {fb_exc}", file=sys.stderr)
                    failed += 1
            else:
                failed += 1

        if args.limit and done >= args.limit:
            break
        if args.sleep > 0:
            time.sleep(args.sleep)

    print(f"Done. Generated {done} image(s), failed {failed} -> {out_dir}")
    return 0 if failed == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
