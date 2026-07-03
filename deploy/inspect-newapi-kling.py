#!/usr/bin/env python3
"""Patch New API Kling adaptor to accept api-key-kling-* bearer tokens."""
from __future__ import annotations

import re
import subprocess
import sys


def main() -> int:
    container = sys.argv[1] if len(sys.argv) > 1 else "spartdata-newapi"
    # Find binary inside container
    out = subprocess.check_output(
        ["sudo", "docker", "exec", container, "sh", "-c", "ls -1 /new-api /one-api /app/new-api 2>/dev/null | head -1"],
        text=True,
    ).strip()
    if not out:
        print("new-api binary not found", file=sys.stderr)
        return 1
    binary_path = out.splitlines()[0]
    print(f"binary: {binary_path}")

    raw = subprocess.check_output(
        ["sudo", "docker", "exec", container, "sh", "-c", f"strings {binary_path} | grep -F 'accessKey|secretKey' | head -3"],
        text=True,
    )
    print("strings sample:", raw[:200] if raw else "(none)")

    # Check if api-key-kling passthrough already compiled in
    has_bearer = subprocess.run(
        ["sudo", "docker", "exec", container, "sh", "-c", f"strings {binary_path} | grep -F api-key-kling | head -1"],
        capture_output=True,
        text=True,
    ).stdout.strip()
    print("has api-key-kling string:", bool(has_bearer))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
