# トップページ（設定資料集）に載せる図版を、企画書の PDF から取り出す。
# 企画書の画面を写すと、図の上に字が乗り、小さくもなるので、PDF の中に入っている元の絵を使う。
# 企画書を差し替えたら、もう一度動かす： python scripts/make-artbook.py
#   src/assets/artbook/*.webp と、大きさの一覧 src/content/generated/artbook.json ができる
import json
from io import BytesIO
from pathlib import Path

import pymupdf
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'src/assets/artbook'
DECKS = {
    'arc': 'ARCANE_CHRONICLE_企画書.pdf',
    'sun': 'SUNDERPLATE_企画書.pdf',
    'des': 'DESTINY_BREAKER_企画書.pdf',
}

# 名前: (企画書, ページ, そのページの何枚めの絵, 切り取る所 or None, できあがりの幅)
PLATES = {
    'arc-cover': ('arc', 1, 0, None, 1536),
    'arc-small': ('arc', 6, 0, None, 560),
    'arc-large': ('arc', 6, 1, None, 760),
    'arc-mid': ('arc', 6, 2, None, 600),
    'arc-fire': ('arc', 9, 0, None, 720),
    'arc-water': ('arc', 9, 1, None, 720),
    'arc-thunder': ('arc', 9, 2, None, 720),
    'arc-wind': ('arc', 9, 3, None, 720),
    'sun-arena': ('sun', 4, 0, None, 1432),
    'sun-screen': ('sun', 5, 0, None, 1432),
    'sun-parry': ('sun', 3, 0, (13, 100, 443, 599), 430),
    'sun-bare': ('sun', 3, 0, (502, 100, 932, 599), 430),
    'sun-pierce': ('sun', 3, 0, (989, 100, 1419, 599), 430),
    'des-world': ('des', 4, 0, None, 1328),
    'des-dice': ('des', 8, 0, None, 900),
    'des-boss': ('des', 10, 0, None, 1344),
    'des-foes': ('des', 10, 1, (15, 60, 637, 289), 622),
    'des-knight': ('des', 7, 0, (107, 88, 319, 411), 212),
    'des-star': ('des', 7, 0, (559, 88, 770, 411), 211),
    'des-tower': ('des', 7, 0, (1011, 88, 1223, 411), 212),
}

# 字や線がページの上に描かれている図は、ページごと写してから切り取る： (企画書, ページ, 切り取る所（ページに対する割合）, 幅)
SCREENS = {
    'arc-screen': ('arc', 4, (.0535, .1355, .9432, .8760), 1400),
}


def picture(doc, page, order):
    found = []
    for item in doc[page - 1].get_images(full=True):
        info = doc.extract_image(item[0])
        if info['width'] * info['height'] >= 90000:
            found.append(info['image'])
    return Image.open(BytesIO(found[order])).convert('RGB')


def screen(doc, page, part, width):
    rect = doc[page - 1].rect
    clip = pymupdf.Rect(rect.width * part[0], rect.height * part[1], rect.width * part[2], rect.height * part[3])
    zoom = width / clip.width
    pix = doc[page - 1].get_pixmap(matrix=pymupdf.Matrix(zoom, zoom), clip=clip)
    return Image.frombytes('RGB', (pix.width, pix.height), pix.samples)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    docs = {key: pymupdf.open(ROOT / 'public/proposals' / name) for key, name in DECKS.items()}
    made = {}
    for name, (deck, page, order, box, width) in PLATES.items():
        art = picture(docs[deck], page, order)
        made[name] = art.crop(box) if box else art
        if made[name].width > width:
            made[name] = made[name].resize((width, round(made[name].height * width / made[name].width)), Image.LANCZOS)
    for name, (deck, page, part, width) in SCREENS.items():
        made[name] = screen(docs[deck], page, part, width)
    sizes = {}
    for name, art in sorted(made.items()):
        art.save(OUT / f'{name}.webp', quality=82, method=6)
        sizes[name] = [art.width, art.height]
        print(name, art.size, (OUT / f'{name}.webp').stat().st_size // 1024, 'KB')
    # うさぎの図（rabbit-*）は Blender で描いたもの。ここでは作らず、大きさだけを一覧に足す
    for path in sorted(OUT.glob('rabbit-*.webp')):
        sizes[path.stem] = list(Image.open(path).size)
    path = ROOT / 'src/content/generated/artbook.json'
    path.write_text(json.dumps(sizes, indent=1) + '\n', encoding='utf-8')


main()
