#!/usr/bin/env python3
"""Check HTML chunk refs vs disk and HTTP status."""
import re
import subprocess
import sys
from pathlib import Path

APP = Path("/opt/spartdata-web")
BASE = "https://www.spartdata.com"


def curl(url: str) -> tuple[int, str]:
    proc = subprocess.run(
        ["curl", "-s", "-w", "\nHTTP:%{http_code}", url],
        text=True,
        capture_output=True,
        check=False,
    )
    out = proc.stdout
    if "HTTP:" in out:
        body, code = out.rsplit("HTTP:", 1)
        return int(code.strip()), body
    return 0, out


def head(url: str) -> int:
    proc = subprocess.run(
        ["curl", "-s", "-o", "/dev/null", "-w", "%{http_code}", url],
        text=True,
        capture_output=True,
        check=False,
    )
    return int(proc.stdout.strip() or "0")


def main() -> int:
    build_id = (APP / ".next" / "BUILD_ID").read_text().strip()
    print(f"BUILD_ID on disk: {build_id}")

    code, html = curl(f"{BASE}/")
    print(f"Homepage HTTP {code}, len={len(html)}")
    refs = sorted(set(re.findall(r"/_next/static/[^\s\"'<>]+", html)))
    print(f"Unique static refs in HTML: {len(refs)}")

    missing = []
    stale = []
    for ref in refs[:40]:
        url = BASE + ref
        status = head(url)
        rel = ref.lstrip("/")
        disk = APP / rel
        on_disk = disk.is_file()
        line = f"  {status} disk={on_disk} {ref}"
        print(line)
        if status == 404:
            missing.append(ref)
        if on_disk and status == 404:
            stale.append(ref)

    main_apps = list((APP / ".next/static/chunks").glob("main-app-*.js"))
    pages = list((APP / ".next/static/chunks/app").glob("page-*.js"))
    print(f"main-app on disk: {[p.name for p in main_apps]}")
    print(f"page chunk on disk: {[p.name for p in pages]}")

    html_main = next((r for r in refs if "main-app-" in r), None)
    if html_main:
        print(f"HTML references main-app: {html_main} -> HTTP {head(BASE + html_main)}")

    if missing:
        print(f"\nFAIL: {len(missing)} static assets 404 — likely stale HTML cache or nginx static mismatch")
        return 1
    print("\nOK: all sampled refs reachable")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
