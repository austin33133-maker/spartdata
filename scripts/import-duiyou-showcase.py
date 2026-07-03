#!/usr/bin/env python3
"""Import Desktop 堆友 _files images into public/showcase + data/showcase.json."""
from __future__ import annotations

import json
import re
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
DESKTOP = Path.home() / "Desktop"
OUT = ROOT / "public" / "showcase"
CATALOG = ROOT / "data" / "showcase.json"
PROMPTS = ROOT / "data" / "showcase-prompts.json"

IMG_EXT = {".png", ".jpg", ".jpeg", ".webp", ".gif"}
MAX_EDGE = 1600

CATEGORIES = [
    ("photo", "商业摄影", "flux-2-pro", "Flux.2 Pro"),
    ("graphic", "品牌平面", "qwen-image", "Qwen-Image"),
    ("fashion", "时尚大片", "flux-2-pro", "Flux.2 Pro"),
    ("ec", "电商主图", "wf-ec-retouch", "EC 精修"),
    ("architecture", "空间建筑", "seedream-45", "Seedream 4.5"),
    ("anime", "IP 角色", "anime-v6", "Anime V6"),
    ("illustration", "概念插画", "aw-painting", "AWPainting"),
    ("video", "视频静帧", "seedance-2", "Seedance 2.0"),
]

AUTHORS = [
    ("Spart Official", "official"),
    ("Lens Collective", "tokyo-lens"),
    ("Brand Atelier", "design-lab"),
    ("Product Craft", "user-ec"),
    ("Future Frame", "future"),
    ("Art Lab", "user-art"),
    ("Portrait Co", "user-photo"),
    ("Game Forge", "game-art"),
    ("Beauty Luxe", "beauty"),
    ("Lifestyle Co", "lifestyle"),
]

TITLE_PREFIX = [
    "Spart Luxe",
    "商业主视觉",
    "品牌 Campaign",
    "创意大片",
    "灵感精选",
    "4A 级 KV",
    "电商 Hero",
    "时尚 Editorial",
]

FALLBACKS = [
    "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&h=1200&fit=crop",
    "https://images.unsplash.com/photo-1634017839464-5c339ebe3fe4?w=800&h=1200&fit=crop",
    "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=800&h=1200&fit=crop",
    "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=800&h=1200&fit=crop",
]


def find_duiyou_dir() -> Path:
    best: Path | None = None
    best_count = 0
    for child in DESKTOP.iterdir():
        if not child.is_dir():
            continue
        count = sum(
            1
            for f in child.iterdir()
            if f.is_file() and f.suffix.lower() in IMG_EXT and not f.name.startswith(".")
        )
        if count > best_count:
            best_count = count
            best = child
    if not best or best_count < 50:
        raise SystemExit(f"Could not find 堆友 _files folder on Desktop (best={best_count})")
    return best


def resize_save(src: Path, dest: Path) -> tuple[int, int]:
    with Image.open(src) as im:
        if getattr(im, "is_animated", False):
            im.seek(0)
        if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info):
            base = im.convert("RGBA")
        else:
            base = im.convert("RGB")
        w, h = base.size
        scale = min(1.0, MAX_EDGE / max(w, h))
        if scale < 1.0:
            base = base.resize((int(w * scale), int(h * scale)), Image.Resampling.LANCZOS)
            w, h = base.size
        dest.parent.mkdir(parents=True, exist_ok=True)
        if base.mode == "RGBA":
            base.save(dest, format="PNG", optimize=True)
        else:
            base.save(dest, format="PNG", quality=90, optimize=True)
        return w, h


def slugify(name: str) -> str:
    stem = Path(name).stem
    stem = re.sub(r"[^\w\u4e00-\u9fff-]+", "-", stem).strip("-")
    return stem[:24] or "work"


def build_entry(idx: int, width: int, height: int, src_name: str) -> dict:
    cat_key, cat_label, model_id, model_name = CATEGORIES[idx % len(CATEGORIES)]
    author, author_id = AUTHORS[idx % len(AUTHORS)]
    title = f"{TITLE_PREFIX[idx % len(TITLE_PREFIX)]} · {slugify(src_name)}"
    item_id = f"w-lib-{idx:03d}"
    return {
        "id": item_id,
        "title": title,
        "author": author,
        "authorId": author_id,
        "likes": 1200 + (idx * 137) % 18000,
        "modelId": model_id,
        "modelName": model_name,
        "category": cat_label,
        "categoryKey": cat_key,
        "tags": ["灵感", "堆友导入", cat_label],
        "fallbackImageUrl": FALLBACKS[idx % len(FALLBACKS)],
        "params": {
            "prompt": f"Spart Luxe commercial visual, {cat_label}, premium editorial",
            "negative": "blur, watermark, low quality",
            "sampler": "DPM++ 2M Karras",
            "steps": 28,
            "cfg": 7,
            "seed": 100000 + idx,
            "width": width,
            "height": height,
        },
    }


def main() -> int:
    src_dir = find_duiyou_dir()
    images = sorted(
        f
        for f in src_dir.iterdir()
        if f.is_file() and f.suffix.lower() in IMG_EXT and not f.name.startswith(".")
    )
    print(f"Source: {src_dir} ({len(images)} images)")

    catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
    existing = [e for e in catalog.get("items", []) if not str(e.get("id", "")).startswith("w-lib-")]
    print(f"Keeping {len(existing)} existing showcase entries")

    new_items: list[dict] = []
    prompt_items: dict[str, str] = {}
    ok = 0
    for i, src in enumerate(images, start=1):
        item_id = f"w-lib-{i:03d}"
        dest = OUT / f"{item_id}.png"
        try:
            w, h = resize_save(src, dest)
            entry = build_entry(i, w, h, src.name)
            new_items.append(entry)
            prompt_items[item_id] = (
                f"Spart Luxe 顶级商业视觉，{entry['category']}，"
                f"Kinfolk × Apple 摄影美学，电影级调色，暖橙品牌光晕"
            )
            ok += 1
            print(f"  ok {item_id} <- {src.name} ({w}x{h})")
        except Exception as exc:
            print(f"  FAIL {src.name}: {exc}")

    catalog["items"] = existing + new_items
    catalog["version"] = 2
    CATALOG.write_text(json.dumps(catalog, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    if PROMPTS.is_file():
        prompts = json.loads(PROMPTS.read_text(encoding="utf-8"))
    else:
        prompts = {"version": 2, "model": "qwen-image-plus", "items": {}}
    prompts.setdefault("items", {}).update(prompt_items)
    PROMPTS.write_text(json.dumps(prompts, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(f"Done: imported {ok}/{len(images)} -> total catalog {len(catalog['items'])}")
    return 0 if ok == len(images) else 1


if __name__ == "__main__":
    raise SystemExit(main())
