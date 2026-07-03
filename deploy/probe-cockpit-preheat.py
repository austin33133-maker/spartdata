#!/usr/bin/env python3
import json
import subprocess

BASE = "http://127.0.0.1:1145"
PATHS = [
    "/api/health",
    "/api/preheat/status",
    "/api/warmup/status",
    "/api/system/preheat",
    "/api/init/status",
    "/api/status",
    "/api/dashboard/preheat",
]


def get(path: str) -> tuple[int, str]:
    p = subprocess.run(
        ["curl", "-s", "-w", "\nHTTP:%{http_code}", f"{BASE}{path}"],
        capture_output=True,
        text=True,
        check=False,
    )
    out = p.stdout
    if "HTTP:" in out:
        body, code = out.rsplit("HTTP:", 1)
        return int(code.strip()), body.strip()[:200]
    return 0, out[:200]


def cf_get(path: str) -> tuple[int, str]:
    p = subprocess.run(
        ["curl", "-s", "-w", "\nHTTP:%{http_code}", f"https://www.spartdata.com/cockpit{path}"],
        capture_output=True,
        text=True,
        check=False,
    )
    out = p.stdout
    if "HTTP:" in out:
        body, code = out.rsplit("HTTP:", 1)
        return int(code.strip()), body.strip()[:200]
    return 0, out[:200]


print("=== local tool ===")
for path in PATHS:
    code, body = get(path)
    print(f"{code} {path} {body}")

print("\n=== via nginx /cockpit ===")
for path in PATHS[:4]:
    code, body = cf_get(path)
    print(f"{code} {path} {body}")

print("\n=== cockpit login ===")
with open("/opt/spartdata-web/.env.cockpit") as f:
    pw = f.read().strip().split("=", 1)[1]
body = json.dumps({"password": pw})
p = subprocess.run(
    ["curl", "-s", "-X", "POST", f"{BASE}/api/auth/login", "-H", "Content-Type: application/json", "-d", body],
    capture_output=True,
    text=True,
    check=False,
)
print(p.stdout[:300])
