#!/usr/bin/env python3
import json
import subprocess

for payload in [
    {"username": "max-1688", "password": "test12345"},
    {"username": "max-1688", "password": "test12345", "email": ""},
]:
    body = json.dumps(payload)
    out = subprocess.check_output([
        "curl", "-s", "-X", "POST", "http://127.0.0.1:3000/api/user/login",
        "-H", "Content-Type: application/json", "-d", body,
    ], text=True)
    print(payload, "=>", out[:200])
