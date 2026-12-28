#!/usr/bin/env python3
"""Rebuild sprites.js from a CrossPet checkout's characters/deepseek folder.

Usage:
    python3 scripts/build_sprites.py --source /path/to/crosspet/characters/deepseek
    python3 scripts/build_sprites.py --source /path/to/crosspet/characters/deepseek --no-mirror

Requires Pillow with WebP support. The source artwork is CC BY-NC-SA 4.0;
see ART-LICENSE.md.
"""
from __future__ import annotations

import argparse
import base64
import io
import json
from pathlib import Path

from PIL import Image, ImageOps

POSES = [
    "idle", "idle-blink", "idle-2", "idle-3", "thinking", "deepthink",
    "listening", "asking", "happy", "oops", "pat", "sleeping", "eat",
    "slack", "swim", "surprised", "proud", "yawn", "stretch", "reading",
    "writing", "running", "searching", "delegating", "drawing",
]


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--source", required=True, type=Path,
                    help="path to crosspet/characters/deepseek")
    ap.add_argument("--out", type=Path,
                    default=Path(__file__).resolve().parent.parent / "sprites.js")
    ap.add_argument("--height", type=int, default=360)
    ap.add_argument("--quality", type=int, default=82)
    ap.add_argument("--no-mirror", action="store_true")
    args = ap.parse_args()

    urls: dict[str, str] = {}
    for pose in POSES:
        path = args.source / f"{pose}.webp"
        if not path.exists():
            raise SystemExit(f"missing pose: {path}")
        im = Image.open(path).convert("RGBA")
        if not args.no_mirror:
            im = ImageOps.mirror(im)
        w = round(im.width * args.height / im.height)
        im = im.resize((w, args.height), Image.LANCZOS)
        buf = io.BytesIO()
        im.save(buf, "WEBP", quality=args.quality, method=6, alpha_quality=90)
        urls[pose] = "data:image/webp;base64," + base64.b64encode(buf.getvalue()).decode()

    mirror_note = ", horizontally mirrored" if not args.no_mirror else ""
    header = (
        "// Generated from CrossPet characters/deepseek/*.webp "
        f"(CC BY-NC-SA 4.0){mirror_note}. Private use.\n"
    )
    args.out.write_text(
        header + "module.exports = " + json.dumps(urls, separators=(",", ":")) + ";\n",
        encoding="utf-8",
    )
    print(f"wrote {args.out} ({args.out.stat().st_size} bytes, {len(urls)} poses)")


if __name__ == "__main__":
    main()
