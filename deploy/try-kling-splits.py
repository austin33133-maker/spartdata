#!/usr/bin/env python3
"""Try Kling key split variants and probe upstream."""
import json
import os
import time
import urllib.error
import urllib.request

try:
    import jwt
except ImportError:
    import subprocess
    subprocess.check_call(["pip", "install", "PyJWT", "-q"])
    import jwt

RAW = "api-key-kling-ljQ-mH3oztXJBzkn1EMp2UuCYAPVA3f8RVe91_tb-wg"
BODY = os.environ.get("KLING_RAW", RAW)
PREFIX = "api-key-kling-"
core = BODY[len(PREFIX) :] if BODY.lower().startswith(PREFIX) else BODY

variants: list[tuple[str, str, str]] = []

# last underscore split
if "_" in core:
    a, s = core.rsplit("_", 1)
    variants.append(("rsplit_last", a, s))

# strip _tb-wg suffix then split half
if core.endswith("_tb-wg"):
    base = core[: -len("_tb-wg")]
    mid = len(base) // 2
    variants.append(("half_after_drop_suffix", base[:mid], base[mid:]))
    variants.append(("24+rest", base[:24], base[24:]))

# first underscore
if "_" in core:
    a, s = core.split("_", 1)
    variants.append(("split_first", a, s))


def probe(label: str, ak: str, sk: str) -> None:
    now = int(time.time())
    token = jwt.encode(
        {"iss": ak, "exp": now + 1800, "nbf": now - 5},
        sk,
        algorithm="HS256",
        headers={"alg": "HS256", "typ": "JWT"},
    )
    for base in ("https://api.klingai.com", "https://api-singapore.klingai.com"):
        url = f"{base}/v1/videos/text2video"
        req = urllib.request.Request(
            url,
            data=json.dumps({"model_name": "kling-v2-master", "prompt": "a cat", "duration": "5"}).encode(),
            method="POST",
            headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
        )
        try:
            with urllib.request.urlopen(req, timeout=20) as resp:
                print(f"OK  {label} {base} HTTP {resp.status} {resp.read(120)[:120]!r}")
                return
        except urllib.error.HTTPError as e:
            msg = e.read(200).decode("utf-8", errors="replace")
            print(f"ERR {label} {base} HTTP {e.code} {msg[:160]}")
        except Exception as e:
            print(f"ERR {label} {base} {e}")


print("core_len", len(core))
for label, ak, sk in variants:
    print(f"\n== {label} ak_len={len(ak)} sk_len={len(sk)} ==")
    probe(label, ak, sk)
