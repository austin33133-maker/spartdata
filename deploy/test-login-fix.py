#!/usr/bin/env python3
"""Quick login probe — New API + Studio route."""
import json
import subprocess
import sys

EMAIL = "max-1688@outlook.com"
PASSWORD = "SpartAdmin2026!"


def post(url: str, payload: dict) -> tuple[int, str]:
    body = json.dumps(payload)
    proc = subprocess.run(
        [
            "curl",
            "-s",
            "-w",
            "\nHTTP:%{http_code}",
            "-X",
            "POST",
            url,
            "-H",
            "Content-Type: application/json",
            "-d",
            body,
        ],
        text=True,
        capture_output=True,
        check=False,
    )
    out = proc.stdout.strip()
    if "HTTP:" in out:
        text, code = out.rsplit("HTTP:", 1)
        return int(code), text.strip()
    return 0, out


def main() -> int:
    code, body = post(
        "http://127.0.0.1:3000/api/user/login",
        {"username": EMAIL, "password": PASSWORD},
    )
    print(f"New API login => HTTP {code} {body[:240]}")

    code2, body2 = post(
        "http://127.0.0.1:3002/api/studio/auth/login",
        {"email": EMAIL, "password": PASSWORD},
    )
    print(f"Studio login (no turnstile) => HTTP {code2} {body2[:240]}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
