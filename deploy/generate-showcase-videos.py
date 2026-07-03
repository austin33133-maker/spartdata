#!/usr/bin/env python3
"""Batch-generate showcase MP4 via DashScope Wan i2v + ffmpeg Ken Burns fallback."""
from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_JSON = ROOT / "data" / "showcase.json"
DEFAULT_PROMPTS = ROOT / "data" / "showcase-video-prompts.json"
DEFAULT_OUT = Path("/opt/spartdata-web/public/showcase")
DEFAULT_IMG_DIR = DEFAULT_OUT

DASHSCOPE_API = os.environ.get(
    "DASHSCOPE_BASE_URL", "https://dashscope.aliyuncs.com/api/v1"
).rstrip("/")
I2V_URL = f"{DASHSCOPE_API}/services/aigc/video-generation/video-synthesis"
TASK_URL = f"{DASHSCOPE_API}/tasks"


def load_env(path: str) -> None:
    if not os.path.isfile(path):
        return
    for line in open(path, encoding="utf-8"):
        line = line.strip()
        if line and "=" in line and not line.startswith("#"):
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def mysql_connect():
    import pymysql

    for path in ("/opt/spartdata-newapi/.env.mysql", str(ROOT / ".env.local")):
        load_env(path)
    return pymysql.connect(
        host=os.environ.get("MYSQL_HOST", "127.0.0.1"),
        port=int(os.environ.get("MYSQL_PORT", "3307")),
        user=os.environ["MYSQL_USER"],
        password=os.environ["MYSQL_PASSWORD"],
        database=os.environ["MYSQL_DATABASE"],
        charset="utf8mb4",
    )


def pick_qwen_key() -> str:
    for key in ("DASHSCOPE_API_KEY", "UPSTREAM_QWEN_KEY", "QWEN_API_KEY"):
        val = os.environ.get(key, "").strip()
        if val:
            return val
    for path in (
        "/opt/spartdata-web/.env.local",
        "/opt/spartdata-web/.env.production",
        "/opt/spartdata-newapi/.env",
    ):
        load_env(path)
    for key in ("DASHSCOPE_API_KEY", "UPSTREAM_QWEN_KEY", "QWEN_API_KEY"):
        val = os.environ.get(key, "").strip()
        if val:
            return val
    try:
        conn = mysql_connect()
        try:
            with conn.cursor() as cur:
                cur.execute(
                    "SELECT `key` FROM channels WHERE (id=3 OR name LIKE '%千问%' OR name LIKE '%DashScope%') "
                    "AND status=1 ORDER BY id ASC LIMIT 1"
                )
                row = cur.fetchone()
                if row and row[0]:
                    return row[0].strip()
        finally:
            conn.close()
    except Exception as exc:
        print(f"  warn: MySQL qwen key: {exc}", file=sys.stderr)
    raise SystemExit("Missing Qwen/DashScope API key")


def http_json(method: str, url: str, api_key: str, body: dict | None = None, headers: dict | None = None) -> dict:
    hdrs = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }
    if headers:
        hdrs.update(headers)
    data = json.dumps(body).encode("utf-8") if body is not None else None
    req = urllib.request.Request(url, data=data, headers=hdrs, method=method)
    try:
        with urllib.request.urlopen(req, timeout=120) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        raw = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"HTTP {exc.code}: {raw[:500]}") from exc


def download_url(url: str, dest: Path) -> None:
    with urllib.request.urlopen(url, timeout=300) as resp:
        dest.write_bytes(resp.read())


def submit_i2v(api_key: str, model: str, prompt: str, img_url: str, resolution: str) -> str:
    payload = {
        "model": model,
        "input": {"prompt": prompt, "img_url": img_url},
        "parameters": {"resolution": resolution, "prompt_extend": True, "watermark": False},
    }
    data = http_json("POST", I2V_URL, api_key, payload, {"X-DashScope-Async": "enable"})
    task_id = (data.get("output") or {}).get("task_id") or data.get("task_id")
    if not task_id:
        raise RuntimeError(f"No task_id: {json.dumps(data)[:400]}")
    return task_id


def poll_i2v(api_key: str, task_id: str, timeout_sec: int = 600) -> str:
    deadline = time.time() + timeout_sec
    while time.time() < deadline:
        data = http_json("GET", f"{TASK_URL}/{task_id}", api_key)
        output = data.get("output") or {}
        status = output.get("task_status") or data.get("task_status") or ""
        if status == "SUCCEEDED":
            url = output.get("video_url") or output.get("results", [{}])[0].get("url")
            if url:
                return url
            raise RuntimeError(f"No video_url in success: {json.dumps(data)[:400]}")
        if status == "FAILED":
            raise RuntimeError(f"Task failed: {json.dumps(data)[:400]}")
        time.sleep(8)
    raise RuntimeError(f"Task timeout: {task_id}")


def ffmpeg_kenburns(png: Path, mp4: Path, duration: int = 5) -> None:
    if not shutil.which("ffmpeg"):
        raise RuntimeError("ffmpeg not installed")
    w, h = 768, 1152
    vf = (
        f"scale={w}:{h}:force_original_aspect_ratio=increase,"
        f"crop={w}:{h},"
        f"zoompan=z='min(zoom+0.0012,1.12)':d={duration * 25}:"
        f"x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':s={w}x{h},"
        f"format=yuv420p"
    )
    cmd = [
        "ffmpeg", "-y", "-loop", "1", "-i", str(png),
        "-vf", vf, "-t", str(duration), "-c:v", "libx264", "-pix_fmt", "yuv420p",
        "-movflags", "+faststart", str(mp4),
    ]
    subprocess.run(cmd, check=True, capture_output=True)


def resolve_prompt(entry: dict, prompt_map: dict) -> str:
    return prompt_map.get(entry["id"]) or (entry.get("params") or {}).get("prompt") or entry.get("title", "")


def main() -> int:
    parser = argparse.ArgumentParser(description="Generate Spart showcase MP4 assets")
    parser.add_argument("--json", default=str(DEFAULT_JSON))
    parser.add_argument("--prompts", default=str(DEFAULT_PROMPTS))
    parser.add_argument("--out", default=str(DEFAULT_OUT))
    parser.add_argument("--img-dir", default=str(DEFAULT_IMG_DIR))
    parser.add_argument("--site-base", default="")
    parser.add_argument("--model", default="")
    parser.add_argument("--resolution", default="")
    parser.add_argument("--ids", default="")
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--limit", type=int, default=0)
    parser.add_argument("--sleep", type=float, default=2.0)
    parser.add_argument("--ffmpeg-only", action="store_true", help="Skip Wan API, use Ken Burns only")
    args = parser.parse_args()

    cfg = {}
    if Path(args.prompts).is_file():
        cfg = json.loads(Path(args.prompts).read_text(encoding="utf-8"))
    prompt_map = cfg.get("items") or {}
    model = args.model or cfg.get("model") or "wan2.2-i2v-flash"
    resolution = args.resolution or cfg.get("resolution") or "720P"
    site_base = (args.site_base or cfg.get("site_base") or "https://www.spartdata.com").rstrip("/")

    api_key = "" if args.ffmpeg_only else pick_qwen_key()
    catalog = json.loads(Path(args.json).read_text(encoding="utf-8"))
    items = catalog.get("items") or []
    out_dir = Path(args.out)
    img_dir = Path(args.img_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    wanted = {x.strip() for x in args.ids.split(",") if x.strip()}
    done = 0
    failed = 0

    print(f"Model={model} resolution={resolution} site={site_base} ffmpeg_only={args.ffmpeg_only}")

    for entry in items:
        item_id = entry["id"]
        if wanted and item_id not in wanted:
            continue
        out_path = out_dir / f"{item_id}.mp4"
        if out_path.exists() and not args.force:
            print(f"  skip {item_id} (exists)")
            continue

        png_path = img_dir / f"{item_id}.png"
        if not png_path.is_file():
            print(f"  skip {item_id} (missing PNG)", file=sys.stderr)
            failed += 1
            continue

        prompt = resolve_prompt(entry, prompt_map)
        img_url = f"{site_base}/showcase/{item_id}.png"
        print(f"  gen {item_id} -> {out_path.name}")

        try:
            if args.ffmpeg_only:
                ffmpeg_kenburns(png_path, out_path)
            else:
                try:
                    task_id = submit_i2v(api_key, model, prompt, img_url, resolution)
                    print(f"    task {task_id} polling…")
                    video_url = poll_i2v(api_key, task_id)
                    download_url(video_url, out_path)
                except Exception as wan_err:
                    print(f"    wan fallback ffmpeg: {wan_err}", file=sys.stderr)
                    ffmpeg_kenburns(png_path, out_path)
            print(f"  ok  {out_path} ({out_path.stat().st_size} bytes)")
            done += 1
        except Exception as exc:
            print(f"  FAIL {item_id}: {exc}", file=sys.stderr)
            failed += 1

        if args.limit and done >= args.limit:
            break
        if args.sleep > 0:
            time.sleep(args.sleep)

    print(f"Done. Generated {done} video(s), failed {failed} -> {out_dir}")

    if done > 0 and shutil.which("pm2"):
        print("==> Restart PM2 so Next.js serves new public/showcase/*.mp4")
        subprocess.run(["pm2", "restart", "spartdata-web"], check=False)

    return 0 if failed == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
