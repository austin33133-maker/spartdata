#!/usr/bin/env python3
"""Download showcase fallbackImageUrl into public/showcase/{id}.png (offline bootstrap)."""
from __future__ import annotations

import json
import ssl
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "data" / "showcase.json"
OUT = ROOT / "public" / "showcase"


def download(url: str) -> bytes:
    ctx = ssl.create_default_context()
    req = urllib.request.Request(url, headers={"User-Agent": "SpartShowcaseBootstrap/1.0"})
    with urllib.request.urlopen(req, context=ctx, timeout=60) as resp:
        return resp.read()


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)
    items = json.loads(CATALOG.read_text(encoding="utf-8")).get("items") or []
    ok = skip = fail = 0
    for entry in items:
        item_id = entry["id"]
        out_path = OUT / f"{item_id}.png"
        if out_path.exists() and out_path.stat().st_size > 4096:
            skip += 1
            continue
        url = entry.get("fallbackImageUrl")
        if not url:
            fail += 1
            continue
        try:
            out_path.write_bytes(download(url))
            print(f"ok  {item_id} ({out_path.stat().st_size} bytes)")
            ok += 1
        except Exception as exc:
            print(f"FAIL {item_id}: {exc}")
            fail += 1
    print(f"Done: downloaded={ok} skipped={skip} failed={fail}")
    return 0 if fail == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
