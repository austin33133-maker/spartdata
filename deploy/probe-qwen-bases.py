#!/usr/bin/env python3
"""Probe Qwen key against candidate base URLs."""
from __future__ import annotations

import json
import sys
import urllib.error
import urllib.request

KEY = open(sys.argv[1], encoding="utf-8").read().strip()
BASES = [
    "https://dashscope.aliyuncs.com/compatible-mode/v1",
    "https://ws-rhsvklrt6xdpmigs.cn-beijing.maas.aliyuncs.com/compatible-mode/v1",
]

results = []
for base in BASES:
    url = f"{base.rstrip('/')}/models"
    req = urllib.request.Request(url, headers={"Authorization": f"Bearer {KEY}"}, method="GET")
    row = {"base_url": base, "url": url}
    try:
        with urllib.request.urlopen(req, timeout=15) as resp:
            row["ok"] = True
            row["http"] = resp.status
    except urllib.error.HTTPError as e:
        row["ok"] = False
        row["http"] = e.code
        row["error"] = e.read(400).decode("utf-8", errors="replace")[:240]
    except Exception as e:
        row["ok"] = False
        row["error"] = str(e)
    results.append(row)

print(json.dumps(results, ensure_ascii=False, indent=2))
