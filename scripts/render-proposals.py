#!/usr/bin/env python3
"""
Render proposal PDFs in public/proposals/ into crisp WebP page images
for the editorial ProposalViewer component, and emit page metadata JSON.
"""

from __future__ import annotations

import json
from pathlib import Path
import pymupdf
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
PROPOSALS_DIR = ROOT / "public" / "proposals"
PAGES_OUT_DIR = PROPOSALS_DIR / "pages"
MANIFEST_OUT = ROOT / "src" / "content" / "generated" / "proposal-pages.json"

TARGETS = [
    ("arcane-chronicle", "ARCANE_CHRONICLE_企画書.pdf"),
    ("sunderplate", "SUNDERPLATE_企画書.pdf"),
    ("destiny-breaker", "DESTINY_BREAKER_企画書.pdf"),
]

TARGET_WIDTH_PX = 1680
WEBP_QUALITY = 88


def render_pdf(project_id: str, pdf_name: str) -> dict:
    pdf_path = PROPOSALS_DIR / pdf_name
    if not pdf_path.exists():
        raise FileNotFoundError(f"Missing PDF: {pdf_path}")

    out_dir = PAGES_OUT_DIR / project_id
    out_dir.mkdir(parents=True, exist_ok=True)

    # Remove stale page files from previous runs if page count changed
    for old in out_dir.glob("p*.webp"):
        old.unlink()

    doc = pymupdf.open(pdf_path)
    first_rect = doc[0].rect
    scale = TARGET_WIDTH_PX / first_rect.width
    matrix = pymupdf.Matrix(scale, scale)

    pages: list[str] = []
    width_px = 0
    height_px = 0

    for idx, page in enumerate(doc, start=1):
        pix = page.get_pixmap(matrix=matrix, alpha=False)
        img = Image.frombytes("RGB", (pix.width, pix.height), pix.samples)
        if idx == 1:
            width_px, height_px = pix.width, pix.height
        filename = f"p{idx:02d}.webp"
        out_path = out_dir / filename
        img.save(out_path, format="WEBP", quality=WEBP_QUALITY, method=5)
        pages.append(f"proposals/pages/{project_id}/{filename}")

    doc.close()
    print(f"[ok] {project_id}: {len(pages)} pages ({width_px}x{height_px})")
    return {
        "width": width_px,
        "height": height_px,
        "pages": pages,
    }


def main() -> None:
    manifest: dict[str, dict] = {}
    for project_id, pdf_name in TARGETS:
        manifest[project_id] = render_pdf(project_id, pdf_name)

    MANIFEST_OUT.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_OUT.write_text(
        json.dumps(manifest, ensure_ascii=False, indent=2) + "\n",
        encoding="utf-8",
    )
    print(f"[ok] wrote {MANIFEST_OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
