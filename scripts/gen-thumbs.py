#!/usr/bin/env python3
"""
趣味のギャラリー（public/interests/<趣味>/*.webp）の縮略図を作る。
一覧には小さい縮略図（同じフォルダの thumbs/ に同じ名前）を並べ、原寸は拡大したときだけ読む。
原寸を一覧でそのまま読むと 1 ページで 10MB を超え、スクロールが重くなるため。
すでにあって原寸より新しい縮略図は作り直さない。写真を足したら npm run gen:thumbs。
"""

from __future__ import annotations

from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
GALLERY_DIR = ROOT / "public" / "interests"

# カードは横幅 400px ほど。高精細な画面でもぼけないよう、長い辺を 2 倍弱にする
LONG_EDGE_PX = 720
WEBP_QUALITY = 74


def make_thumb(src: Path, dst: Path) -> None:
    with Image.open(src) as im:
        im = ImageOps.exif_transpose(im)
        im.thumbnail((LONG_EDGE_PX, LONG_EDGE_PX), Image.LANCZOS)
        # 位置情報などのメタデータは書き出さない
        im.save(dst, "WEBP", quality=WEBP_QUALITY, method=6)


def main() -> None:
    made = skipped = 0
    for src in sorted(GALLERY_DIR.glob("*/*.webp")):
        dst = src.parent / "thumbs" / src.name
        if dst.exists() and dst.stat().st_mtime >= src.stat().st_mtime:
            skipped += 1
            continue
        dst.parent.mkdir(exist_ok=True)
        make_thumb(src, dst)
        made += 1
    print(f"thumbs: {made} made, {skipped} up to date")


if __name__ == "__main__":
    main()
