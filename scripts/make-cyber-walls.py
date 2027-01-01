"""
Cyberpunk 2077 の世界の、街の絵を、ページで使う形にまとめる（src/assets/textures/ の cyber-*.webp）。

scripts/scenes/ の 3 つが書き出したものを、同じフォルダに置いておく：
  cyber_film.py   … 壁を真正面から写した 6 枚（色・照り・明かりの当たり方・灯り・奥行き・ガラス）。奥行きは、縁がにじむと、
                    壁に、ありもしない斜面ができるので、劣化させずに持つ
  cyber_rooms.py  … 窓の向こうの、16 の部屋（rooms.png）
  cyber_things.py … 通りの看板・渡り廊下・空の車・人（things-*.png。透ける。下の THINGS の並びで、1 枚にまとめる）

使い方: python scripts/make-cyber-walls.py <書き出したフォルダ>
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / 'src/assets/textures'


def least(a):
    """縦横 2 つずつの画素から、いちばん手前のものを残す。細い手すりが、消えないように"""
    h, w = a.shape
    return a.reshape(h // 2, 2, w // 2, 2).min((1, 3))


def tower(a):
    """奥行きの絵の右に、半分ずつに縮めたものを積む。ページの側は、粗いほうから順にたどって、何もない所を、大またで進む"""
    n = len(a)
    out = np.zeros((n, n * 3 // 2), 'uint8')
    out[:, :n] = a
    top = 0
    while len(a) > 8:
        a = least(a)
        out[top:top + len(a), n:n + len(a)] = a
        top += len(a)
    return Image.fromarray(out)


def save(image, name, **how):
    path = OUT / f'cyber-{name}.webp'
    image.save(path, method=6, **how)
    print(f'{path.name:20} {image.size[0]}x{image.size[1]}  {path.stat().st_size // 1024} KB')


# 通りに置く物の、1 枚（SHEET）の中の場所。ページの側（src/lib/scene/cyber-hang.ts の SHEET と PICTURES）と、そろえる
SHEET = (1024, 1152)
THINGS = {'blades': (0, 0), 'cars': (0, 512), 'span-0': (0, 640), 'span-1': (512, 640), 'span-2': (0, 768), 'span-3': (512, 768), 'badges': (0, 896), 'folk': (0, 1024), 'props': (512, 1024)}


def gathered(raw):
    sheet = Image.new('RGBA', SHEET)
    for name, spot in THINGS.items():
        sheet.paste(Image.open(raw / f'things-{name}.png').convert('RGBA'), spot)
    return sheet


def bled(image):
    """透けている所にも、すぐ隣の色をにじませておく。縮めて見たときに、縁に黒や白がのぞかないように"""
    a = np.asarray(image.convert('RGBA'), float)
    rgb, alpha = a[..., :3].copy(), a[..., 3] / 255
    full = alpha > 0.5
    low, small, weight = [], rgb * alpha[..., None], alpha.copy()
    while all(n % 2 == 0 for n in weight.shape):
        h, w = (n // 2 for n in weight.shape)
        small = small.reshape(h, 2, w, 2, 3).sum((1, 3))
        weight = weight.reshape(h, 2, w, 2).sum((1, 3))
        low.append((small, weight))
    fill = np.zeros_like(rgb)
    for small, weight in reversed(low):
        n = len(a) // len(small)
        have = (weight > 1e-3)[..., None]
        fill = np.where(np.repeat(np.repeat(have, n, 0), n, 1), np.repeat(np.repeat(small / np.maximum(weight, 1e-3)[..., None], n, 0), n, 1), fill)
    out = np.where(full[..., None], rgb, np.where((alpha > 1e-3)[..., None], rgb, fill))
    return Image.fromarray(np.dstack([out, a[..., 3]]).clip(0, 255).round().astype('uint8'), 'RGBA')


def main():
    raw = Path(sys.argv[1])
    read = lambda name: Image.open(raw / f'{name}.png').convert('RGB')
    walls = read('walls')
    half = (walls.width // 2, walls.height // 2)
    save(walls, 'walls', quality=76)
    save(read('light').resize(half, Image.LANCZOS), 'walls-light', quality=80)
    save(read('lamps').convert('L').resize(half, Image.LANCZOS), 'walls-lamps', quality=78)
    # 奥行きは 1.5 cm きざみ、ガラスは 5 段にする。見た目は変わらず、大きさは 5 分の 1 になる
    save(tower(least(np.asarray(read('depth').convert('L'))) // 3 * 3).convert('RGB'), 'walls-form', lossless=True, quality=100)
    # 赤 = ガラス、緑 = 照り。照りは、ぼんやりした映りこみに使うだけなので、さらに半分の粗さで、8 段にする
    stepped = lambda image, steps: (np.round(np.asarray(image, float) / 255 * steps) / steps * 255).round().astype('uint8')
    glass = stepped(read('glass').convert('L').resize(half, Image.BOX), 4)
    gloss = stepped(read('gloss').convert('L').resize((half[0] // 2, half[1] // 2), Image.BOX), 7).repeat(2, 0).repeat(2, 1)
    save(Image.fromarray(np.dstack([glass, gloss, np.zeros_like(glass)])), 'walls-glass', lossless=True, quality=100)
    save(read('rooms'), 'rooms', quality=78)
    save(bled(gathered(raw)), 'things', quality=82, alpha_quality=90, exact=True)


if __name__ == '__main__':
    main()
