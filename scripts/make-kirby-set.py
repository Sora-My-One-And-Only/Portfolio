"""
Blender で撮った、星のカービィ ディスカバリーの世界の絵（scripts/scenes/kirby_*.py）を、色を整えて .webp にする。
仕上げの明るさの曲線は、ページの中の立体（src/lib/stage/glow.ts）と同じものを掛ける。透ける所は、縁の色を外へ広げておく（縮めたときに、黒い縁が出ないように）

使い方: python scripts/make-kirby-set.py <撮った物の置き場所> <名前 …> [--out src/assets/worlds/kirby] [--quality 82]
        python scripts/make-kirby-set.py - --bank            できあがった雲（cloud0〜4）を並べて、章の境目の、ひと続きの雲の岸（bank.webp）を作る
"""
import argparse
from pathlib import Path

import numpy as np
from PIL import Image

EXPOSURE = 0.86                 # theatre.ts の exposure とそろえる


def develop(light, bright=EXPOSURE):
    x = np.maximum(light * bright, 0)
    return np.clip((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0, 1) ** (1 / 2.2)


def spread(c, a, times=6):
    """透けている所へ、となりの色を広げる"""
    c, w = c * a[..., None], a.copy()
    out = np.where(w[..., None] > 0.02, c / np.maximum(w[..., None], 1e-4), 0); have = w > 0.02
    for _ in range(times):
        near, many = np.zeros_like(out), np.zeros(have.shape)
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            near += np.roll(out * have[..., None], (dy, dx), (0, 1)); many += np.roll(have, (dy, dx), (0, 1))
        fill = ~have & (many > 0); out[fill] = near[fill] / many[fill][..., None]; have |= fill
    return out


def bank(home, wide=1520, cut=(110, 370), seam=250):
    """雲を 2 列に並べて、左右のつながる 1 本の岸にする。雲の絵は、明るさだけの型紙なので、ここで色を付ける（スマホの版面で、CSS から使う）"""
    lit, dim, sheet = np.array([255, 255, 255.]), np.array([168, 210, 242.]), Image.new('RGBA', (wide, 430))
    def cloud(i, flip):
        a = np.asarray(Image.open(home / f'cloud{i}.webp').convert('RGBA')).astype(float); v = np.clip((a[..., 0] / 255 - 0.40) / 0.55, 0, 1); v = v * v * (3 - 2 * v)
        one = Image.fromarray(np.dstack([dim + (lit - dim) * v[..., None], a[..., 3]]).clip(0, 255).astype('uint8')); one = one.crop(one.getbbox())
        return one.transpose(Image.FLIP_LEFT_RIGHT) if flip else one
    # 奥の列と、手前の列：（どの雲か, 左端, 幅[, 裏返す]）。seam の高さで、すき間なくつながる
    rows = (((0, -60, 430), (3, 250, 470), (1, 600, 420), (4, 900, 460), (0, 1240, 430)), 0.60), (((2, -150, 400), (4, 120, 430), (0, 430, 400, True), (2, 730, 430), (3, 1050, 420, True), (1, 1340, 400)), 0.42)
    for row, lift in rows:
        for i, x, w, *flip in row:
            one = cloud(i, bool(flip)); h = round(one.height * w / one.width); one = one.resize((w, h), Image.LANCZOS); y = round(seam - h * lift)
            for at in (x - wide, x, x + wide):
                if -w < at < wide:
                    sheet.alpha_composite(one, (max(0, at), max(0, y)), (max(0, -at), max(0, -y)))
    sheet.crop((0, cut[0], wide, cut[1])).save(home / 'bank.webp', quality=84, method=6, alpha_quality=90)


if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('home'); p.add_argument('names', nargs='*'); p.add_argument('--bank', action='store_true'); p.add_argument('--out', default='src/assets/worlds/kirby'); p.add_argument('--quality', type=int, default=82); p.add_argument('--gain', type=float, default=1.0)
    o = p.parse_args(); Path(o.out).mkdir(parents=True, exist_ok=True)
    if o.bank:
        bank(Path(o.out))
    for name in o.names:
        got = np.load(f'{o.home}/{name}.npz')['colour'].astype(np.float32); a = np.clip(got[..., 3], 0, 1)
        c = develop(np.where(a[..., None] > 0.003, got[..., :3] / np.maximum(a[..., None], 0.003), 0), EXPOSURE * o.gain); solid = a.min() > 0.999
        c = c if solid else spread(c, a); image = Image.fromarray((np.dstack([c] if solid else [c, a]).clip(0, 1) * 255 + 0.5).astype(np.uint8), 'RGB' if solid else 'RGBA')
        to = Path(o.out) / f'{name}.webp'; image.save(to, quality=o.quality, method=6, alpha_quality=88, exact=True); print(to, image.size, f'{to.stat().st_size / 1024:.0f} kB')
