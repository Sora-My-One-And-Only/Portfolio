"""
ゼルダの世界の、空を泳ぐ長い竜（うさぎの耳がある）。まっすぐに伸ばした姿で作り、くねらせるのは、サイトの側（src/lib/stage/zelda/serpent.ts）。
1 は 1.35 m。x が頭の向き、y が上（座標は make_hare.py と同じ、サイトの向き）。頂点の色は、赤が陰り、緑が 2 組の色の混ざりぐあい（体の青〜ひれの氷色）、青が光る強さ。
貼る場所（uv）は、横が尾から首まで（0〜1）、縦が背から測った角度（0.1〜0.9）。体のほかは、縦を 0 にして、うろこと光の粒を描かない。
"""
import math

import numpy as np

from heap import TAU, Heap
from kit import arguments, start
from make_hare import lumps, patch, turned

PALE = 1.0
TAIL, NECK = -85.0, 79.0
# 体のほかの、貼る場所
BARE = (0.0, 0.0)


def girth(x):
    """体の太さ。尾は細く、胸でいちばん太く、首で少し締まる"""
    return np.interp((np.asarray(x, float) - TAIL) / (NECK - TAIL), [0, 0.06, 0.25, 0.50, 0.72, 0.88, 0.96, 1], [0.25, 0.8, 1.9, 3.2, 4.0, 3.5, 2.7, 2.5])


def trunk(h):
    x, turn = np.meshgrid(np.linspace(TAIL, NECK, 92), np.linspace(0, TAU, 19), indexing='ij')
    r, up = girth(x), np.cos(turn)
    belly = np.clip((-up - 0.45) / 0.35, 0, 1)
    plate = (x / 2.7) % 1
    r = r * (1 + 0.16 * np.maximum(up, 0) ** 5 + belly * (0.07 * plate - 0.06))
    spots = np.stack([x, r * up * 1.05, r * np.sin(turn) * 0.92], -1)
    shade = 1 - belly * 0.35 * np.exp(-((plate - 0.02) / 0.10) ** 2)
    patch(h, 'dragon', spots, np.stack([(x - TAIL) / (NECK - TAIL), 0.1 + 0.8 * turn / TAU], -1), np.stack([shade, shade * belly * 0.75, 0 * x], -1), np.stack([x[:, 0], 0 * x[:, 0], 0 * x[:, 0]], -1))


def blade(h, root, way, long, wide, thin, curl=(0, 0, 0), side=None, kind=PALE, glow=0.9, steps=6, shape=None):
    """先のとがった、平たいひれ・耳・爪。way へ伸び、先へ行くほど curl のほうへ曲がる。side は、幅の向き"""
    t = np.linspace(0, 1, steps)
    root, way, curl = (np.asarray(v, float) for v in (root, way, curl))
    path = root + np.outer(t, way) * long + np.outer(t ** 2, curl) * long
    along = np.gradient(path, axis=0)
    along /= np.linalg.norm(along, axis=1, keepdims=True)
    side = np.tile((1.0, 0, 0) if side is None else side, (steps, 1))
    side = side - along * (side * along).sum(1, keepdims=True)
    side /= np.linalg.norm(side, axis=1, keepdims=True)
    flat = np.cross(along, side)
    grow = (shape or (lambda t: (1 - t) ** 0.75))(t)
    rings = np.linspace(0, TAU, 7)
    spots = path[:, None] + side[:, None] * (np.cos(rings) * grow[:, None] * wide / 2)[..., None] + flat[:, None] * (np.sin(rings) * grow[:, None] * thin / 2)[..., None]
    tones = np.stack([0.72 + 0.28 * t, (0.72 + 0.28 * t) * (kind * (0.35 + 0.65 * t)), glow * t ** 2.2], -1)
    patch(h, 'dragon', spots, BARE, np.repeat(tones[:, None], 7, 1), path)


def spine(h):
    """背びれ。大きいものと小さいものが、代わる代わる並ぶ"""
    for i, x in enumerate(np.linspace(-76, 74, 40)):
        size = (0.55 if i % 2 else 1.0) * (1.6 + 4.6 * math.sin(math.pi * np.interp(x, [-85, 20, 79], [0.06, 0.5, 0.80])))
        blade(h, (x + 1.2, girth(x) * 1.02, 0), (-0.45, 0.90, 0), size, 1.7 + size * 0.34, 0.75, (-0.42, -0.10, 0))


def head(h):
    # 横から見た形：首・ほお・額・鼻すじ・鼻先。（x, 上, 下, 半分の幅）
    cut = np.array([(77.0, 2.6, -2.4, 2.3), (80.0, 3.2, -2.8, 2.9), (82.5, 3.7, -2.7, 3.1), (85.0, 3.7, -2.0, 2.9), (87.5, 2.7, -1.3, 2.3), (90.5, 1.9, -0.9, 1.75), (93.5, 1.75, -0.7, 1.6), (96.0, 1.65, -0.55, 1.55), (97.4, 1.2, -0.3, 1.25), (98.2, 0.45, 0.15, 0.3)])
    at = np.concatenate([np.linspace(77, 96, 18), [96.8, 97.4, 97.9, 98.2]])
    top, low, wide = (np.interp(at, cut[:, 0], cut[:, k]) for k in (1, 2, 3))
    wide[-1], top[-1], low[-1] = 0, 0.3, 0.3
    turn = np.linspace(0, TAU, 21)
    up, out = np.cos(turn), np.sin(turn)
    mid, high = (top + low) / 2, (top - low) / 2
    # 目の上は、眉の骨が張り出し、鼻の横は、少しふくらむ
    brow = np.exp(-((at - 85.6) / 1.9) ** 2)[:, None] * np.exp(-((up - 0.62) / 0.22) ** 2)
    nostril = np.exp(-((at - 95.6) / 1.0) ** 2)[:, None] * np.exp(-((up - 0.45) / 0.35) ** 2)
    spots = np.stack([np.repeat(at[:, None], 21, 1), mid[:, None] + high[:, None] * up + brow * 0.42, wide[:, None] * np.sign(out) * np.abs(out) ** 0.85 * (1 + 0.20 * brow + 0.16 * nostril)], -1)
    bridge = np.clip((at - 86) / 9, 0, 1)[:, None] * np.maximum(up, 0) ** 2
    tone = np.stack([1 - 0.25 * np.maximum(-up, 0) ** 2 + 0 * bridge, 0.10 + 0.55 * bridge + 0.35 * np.maximum(-up, 0), 0 * bridge], -1)
    patch(h, 'dragon', spots, BARE, tone, np.stack([at, mid, 0 * at], -1))
    # 下あごは、少し開いている
    at = np.concatenate([np.linspace(81.0, 94.0, 9), [95.0, 95.6, 95.9]])
    k = np.clip((at - 81.0) / 14.9, 0, 1)
    close = np.sqrt(np.clip((95.9 - at) / 2.2, 0, 1))
    mid, high, wide = -1.9 - 1.25 * k, (0.85 - 0.45 * k) * close, (2.1 - 1.0 * k ** 0.8) * close
    ring = np.linspace(0, TAU, 13)
    spots = np.stack([np.repeat(at[:, None], 13, 1), mid[:, None] + high[:, None] * np.cos(ring), wide[:, None] * np.sin(ring)], -1)
    patch(h, 'dragon', spots, BARE, np.broadcast_to((0.85, 0.5, 0), (12, 13, 3)), np.stack([at, mid, 0 * at], -1))
    # 鼻先の小さな角と、額から首へ流れるたてがみ
    blade(h, (94.6, 1.3, 0), (-0.25, 1, 0), 2.3, 1.4, 0.7, (-0.3, 0, 0))
    for s in (-1, 1):
        # うさぎの耳：うしろへなびく。付け根は細く、真ん中でふくらむ
        blade(h, (82.3, 2.5, s * 1.3), (-0.52, 0.86, s * 0.20), 18.5, 4.0, 1.1, (-0.62, -0.42, 0), (0.86, 0.52, 0), 0.85, 0.75, 14, lambda t: (0.34 + 0.95 * np.sin(t * math.pi * 0.80 + 0.22)) * np.sqrt(1 - t ** 4))
        for i, (up, long_) in enumerate([(0.95, 6.5), (0.45, 9.0), (0.02, 10.0), (-0.38, 7.5), (-0.75, 5.0)]):
            blade(h, (81.8, up * 1.9, s * (2.3 - abs(up) * 0.8)), (-0.95, 0.30 * up + 0.10, s * 0.46), long_ * 1.12, 2.0, 0.7, (-0.15, 0.12 * up, -s * 0.10), (0, 1, 0))
        # 目は、切れ長に光る
        a, b = np.meshgrid(np.linspace(0, TAU, 11), np.linspace(0, math.pi, 7))
        eye = np.stack([86.3 + 1.2 * np.cos(b), 1.45 + 0.46 * np.sin(b) * np.cos(a) - 0.30 * np.cos(b), s * (2.28 - 0.18 * np.cos(b) + 0.42 * np.sin(b) * np.sin(a))], -1)
        patch(h, 'dragon', eye, BARE, np.array((1.0, 1.0, 1.25)), (86.3, 1.45, s * 2.28))
        # ひげ
        t = np.linspace(0, 1, 15)
        path = np.stack([95.2 + 1.5 * np.sin(t * 3.0) - 34 * t ** 1.3, 0.5 - 6.5 * np.sin(t * 2.3) + 2.4 * np.sin(t * 7.0) * t, s * (1.0 + 5.0 * np.sin(t * 1.9))], -1)
        h.pipe('dragon', turned(path), list(0.32 * (1 - t) ** 0.7 + 0.08), 7, tone=np.array((1.0, 0.9, 0.35)))


def legs(h):
    """短い足を、うしろへ流している"""
    for x, size in ((44.0, 1.0), (-12.0, 0.84)):
        for s in (-1, 1):
            r = float(girth(x))
            hip = np.array([x, -r * 0.45, s * r * 0.72])
            path = hip + size * np.array([(1.0, 0.6, -s * 0.8), (-0.8, -1.4, s * 1.2), (-3.4, -3.4, s * 2.0), (-6.4, -3.6, s * 2.1), (-9.2, -5.0, s * 1.9), (-10.8, -5.2, s * 1.9)])
            h.pipe('dragon', turned(path), [v * size for v in (1.9, 1.75, 1.20, 0.80, 0.72, 0.85)], 8, tone=np.array((0.95, 0.15, 0)))
            for k in (-1, 0, 1):
                blade(h, path[-1] + (0.3, 0, k * 0.5), (-0.92, -0.25, k * 0.36), 3.3 * size, 0.85 * size, 0.7 * size, (-0.05, -0.35, 0), (0, 1, 0), 1.0, 0.25, 5)
            blade(h, path[3] + (0.6, 0.3, 0), (-0.75, 0.62, s * 0.2), 4.2 * size, 1.5 * size, 0.5, (-0.3, 0, 0))


def tail(h):
    for up, long_ in ((0.95, 8.0), (0.48, 12.5), (0.0, 16.0), (-0.48, 12.0), (-0.95, 7.0)):
        blade(h, (TAIL + 2.2, up * 0.45, 0), (-0.92, 0.42 * up, 0), long_, 2.7, 0.55, (-0.1, 0.34 * up, 0), (0, 1, 0), 1.0, 0.95, 10, lambda t: (0.35 + 0.95 * np.sin(t * math.pi * 0.85 + 0.2)) * np.sqrt(1 - t ** 3))


def dragon():
    h = Heap(3)
    # 絵は使わないが、貼る場所を残すために、絵の名前を付ける（heap.py は、絵のない質感の場所を捨てる）
    h.skin('dragon', 'scale', 1.0, rough=1.0)
    for make in (trunk, spine, head, legs, tail):
        make(h)
    h.send('zelda-dragon', far=9.0, depth=0.75, angle=50, samples=48, size=900)


if __name__ == '__main__':
    start()
    for name in arguments() or ['dragon']:
        globals()[name]()
