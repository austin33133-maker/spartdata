#!/usr/bin/env python3
"""Upgrade New API image and restart gateway."""
from __future__ import annotations

import json
import subprocess
import sys


def run(cmd: list[str]) -> tuple[int, str]:
    proc = subprocess.run(cmd, capture_output=True, text=True)
    out = (proc.stdout or "") + (proc.stderr or "")
    return proc.returncode, out.strip()


def main() -> int:
    container = sys.argv[1] if len(sys.argv) > 1 else "spartdata-newapi"
    steps: list[dict[str, object]] = []

    code, out = run(["sudo", "docker", "inspect", container, "--format", "{{.Config.Image}}"])
    steps.append({"step": "current_image", "code": code, "out": out})
    if code != 0:
        print(json.dumps({"ok": False, "steps": steps}, ensure_ascii=False, indent=2))
        return 1

    image = out.strip() or "calciumion/new-api:latest"
    code, out = run(["sudo", "docker", "pull", image])
    steps.append({"step": "pull", "code": code, "out": out[-400:]})
    code, out = run(["sudo", "docker", "restart", container])
    steps.append({"step": "restart", "code": code, "out": out[-400:]})
    code, out = run(["sudo", "docker", "ps", "--filter", f"name={container}", "--format", "{{.Status}}"])
    steps.append({"step": "status", "code": code, "out": out})

    print(json.dumps({"ok": code == 0, "steps": steps}, ensure_ascii=False, indent=2))
    return 0 if code == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
