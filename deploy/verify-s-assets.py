#!/usr/bin/env python3
"""Verify homepage HTML chunk refs match disk and return HTTP 200 via nginx static path."""
from __future__ import annotations

import argparse
import re
import subprocess
import sys
from pathlib import Path


def curl_body(url: str, timeout: int = 25) -> tuple[int, str]:
    proc = subprocess.run(
        ["curl", "-sf", "--max-time", str(timeout), url],
        text=True,
        capture_output=True,
        check=False,
    )
    if proc.returncode != 0 and not proc.stdout:
        return 0, proc.stderr or ""
    return 200, proc.stdout


def head(url: str, timeout: int = 15) -> int:
    proc = subprocess.run(
        ["curl", "-s", "-o", "/dev/null", "-w", "%{http_code}", "--max-time", str(timeout), url],
        text=True,
        capture_output=True,
        check=False,
    )
    try:
        return int(proc.stdout.strip() or "0")
    except ValueError:
        return 0


def main() -> int:
    parser = argparse.ArgumentParser(description="Verify s-assets chunk refs after deploy")
    parser.add_argument("--app", default="/opt/spartdata-web", help="App root on server")
    parser.add_argument("--origin", default="http://127.0.0.1:3002", help="Next.js origin")
    parser.add_argument("--public", default="", help="Optional public URL for CF check")
    parser.add_argument("--host", default="www.spartdata.com", help="Host header for origin checks")
    args = parser.parse_args()

    app = Path(args.app)
    build_id_path = app / ".next" / "BUILD_ID"
    if not build_id_path.is_file():
        print(f"FAIL: missing {build_id_path}")
        return 1

    build_id = build_id_path.read_text(encoding="utf-8").strip()
    print(f"BUILD_ID={build_id}")

    origin_home = f"{args.origin.rstrip('/')}/"
    proc = subprocess.run(
        [
            "curl",
            "-sf",
            "--max-time",
            "25",
            "-H",
            f"Host: {args.host}",
            origin_home,
        ],
        text=True,
        capture_output=True,
        check=False,
    )
    if proc.returncode != 0:
        print(f"FAIL: GET {origin_home} (Host: {args.host})")
        return 1

    html = proc.stdout
    if build_id not in html:
        print("FAIL: HTML BUILD_ID mismatch — stale RSC cache or partial deploy")
        return 1
    print("PASS: HTML references current BUILD_ID")

    s_refs = sorted(
        {ref.rstrip("\\") for ref in re.findall(r"/s-assets/v2/_next/static/[^\s\"'<>\\]+", html)}
    )
    legacy = sorted(set(re.findall(r'"/_next/static/[^\s"]+', html)))
    print(f"s-assets refs: {len(s_refs)}, legacy /_next/static refs: {len(legacy)}")

    if legacy:
        print(f"FAIL: {len(legacy)} legacy /_next/static refs in HTML (assetPrefix drift)")
        for ref in legacy[:5]:
            print(f"  {ref}")
        return 1

    if not s_refs:
        print("FAIL: no /s-assets/v2/_next/static refs in homepage HTML")
        return 1

    static_root = app / ".next" / "static"
    fails: list[str] = []

    for ref in s_refs:
        rel = ref.removeprefix("/s-assets/v2/_next/static/")
        disk_path = static_root / rel
        nginx_url = f"http://127.0.0.1{ref}"
        code = head(nginx_url)
        on_disk = disk_path.is_file()
        if code != 200 or not on_disk:
            fails.append(f"{code} disk={on_disk} {ref}")
            print(f"  FAIL {code} disk={on_disk} {ref}")
        else:
            print(f"  OK   {code} {ref}")

    if fails:
        print(f"\nFAIL: {len(fails)}/{len(s_refs)} static assets broken (white-screen risk)")
        return 1

    if args.public:
        public_base = args.public.rstrip("/")
        sample = s_refs[:3] + s_refs[-2:]
        for ref in sample:
            code = head(public_base + ref)
            print(f"  public {code} {ref}")
            if code != 200:
                print(f"WARN: public edge returned {code} for {ref}")

    print(f"\nOK: all {len(s_refs)} s-assets refs reachable on nginx")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
