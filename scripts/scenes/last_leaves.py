"""
The Last of Us の世界の、カメラのすぐ前に垂れる、つた。キリンが、これをかき分けて顔を出す（長さの違う 3 本・口にくわえる小枝・舞い落ちる 1 枚）。
近くで見るので、葉は 5 つに裂けた形を面で作り、葉脈・ふくらみ・虫食いの染みは、式で描く。

点の色には、色ではなく、揺らし方を入れる：赤は葉ごとの揺れの始まり、緑は揺れやすさ（茎で 0、葉の先で 1）、青は葉ごとの明るさ。

使い方: SHOTS=<絵の置き場所> <Blender 4.5> -b --factory-startup -P scripts/scenes/last_leaves.py -- all
できたら: node scripts/pack-models.mjs last strands
"""
import math
import os
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from craft import QUICK, look, ship  # noqa: E402
from kit import mesh, start  # noqa: E402
from paintwork import away, dress, hue, mix, noise  # noqa: E402
from sculpt import between, colours, ease  # noqa: E402

RNG = np.random.default_rng(17)
unit = lambda v: np.asarray(v, float) / np.linalg.norm(v)

# 葉の右半分の輪郭。付け根が原点、先が (0, 1)
HALF = np.array([(0, 0), (0.08, -0.115), (0.20, -0.165), (0.35, -0.145), (0.455, -0.055), (0.435, 0.055), (0.385, 0.150), (0.47, 0.235), (0.585, 0.335),
                 (0.655, 0.440), (0.52, 0.462), (0.395, 0.475), (0.300, 0.535), (0.245, 0.650), (0.165, 0.800), (0.075, 0.925), (0, 1)])
TIPS = [(0, 1), (0.655, 0.440), (0.455, -0.055)]
CORE = np.array([0, 0.24])
SIZE = 512 if QUICK else 1024


def patch(kind, p):
    """葉の面の上の点を、絵の中の場所へ。左下・右下・左上に 3 通りの葉、右上に茎"""
    return ((kind % 2 + 0.5 + p[0] / 1.5) / 2, (kind // 2 + (p[1] + 0.24) / 1.30) / 2)


def veins():
    """葉脈：付け根から 5 本の大きな脈と、そこから斜めに出る細い脈"""
    main, fine = [], []
    for x, y in TIPS:
        for face in ((1, -1) if x else (1,)):
            tip = np.array([x * face, y]) * 0.97
            bend = np.array([-tip[1], tip[0]]) * 0.05 * face
            line = [tip * t + bend * math.sin(math.pi * t) for t in np.linspace(0, 1, 7)]
            main.append(line)
            for k, t in enumerate((0.20, 0.38, 0.56, 0.75)):
                for side in (1, -1):
                    root = tip * t + bend * math.sin(math.pi * t)
                    a = side * math.radians(47 - 12 * t + 5 * ((k * 5 + side) % 3))
                    root = tip * (t + 0.05 * side * (k % 2 - 0.5)) + bend * math.sin(math.pi * t)
                    way = tip / np.linalg.norm(tip)
                    out = np.array([way[0] * math.cos(a) - way[1] * math.sin(a), way[0] * math.sin(a) + way[1] * math.cos(a)])
                    long_ = 0.40 * (1.04 - t) * (0.85 + 0.3 * ((k * 7 + side) % 3) / 2)
                    fine.append([root, root + out * long_ * 0.55, root + out * long_ + way * long_ * 0.18])
    return main, fine


def skin():
    """絵を描く：つやのある葉 3 通りと、茎の皮"""
    n = SIZE // 2
    v, u = (np.mgrid[0:n, 0:n] + 0.5) / n
    spot = np.stack([(u.ravel() - 0.5) * 1.5, v.ravel() * 1.30 - 0.24, np.zeros(n * n)], 1).astype(np.float32)
    main, fine = veins()
    flat = lambda line: np.array([(*p, 0) for p in line])
    along = np.linalg.norm(spot[:, :2], axis=1)
    big = np.min([away(spot, flat(line)) for line in main], 0)
    small = np.min([away(spot, flat(line)) for line in fine], 0)
    # 外へ行くほど細い
    trunk = ease(1, 0.35, big / (0.017 - 0.011 * np.clip(along, 0, 1)))
    twig = ease(1, 0.2, small / 0.0050) * 0.6
    net = noise(spot, 15, 4, 5, 0.6)
    # 脈と脈の間が、ふっくら盛り上がる
    swell = ease(-0.02, 0.085, np.minimum(big * 0.9, small))
    whole, rough, high = np.zeros((SIZE, SIZE, 3), np.float32), np.full((SIZE, SIZE), 0.55, np.float32), np.zeros((SIZE, SIZE), np.float32)
    line = np.concatenate([HALF, (HALF[:-1] * (-1, 1))[::-1]])
    rim = away(spot, flat(line))
    for kind, (deep, fresh, pale, old) in enumerate((('#2f4d1c', '#55792f', '#b3c17a', 0.25), ('#3b5a20', '#6d8f38', '#c6cf88', 0.05), ('#34481d', '#66752f', '#c0b878', 0.85))):
        tone = mix(hue(deep), hue(fresh), np.clip(0.42 + 0.40 * noise(spot, 3.2, 3, kind * 3 + 1) + 0.26 * swell, 0, 1))
        tone = mix(tone, hue(fresh) * 1.12, 0.22 * np.clip(net, 0, 1))
        tone = mix(tone, hue(pale), trunk * 0.78 + twig * (1 - trunk) * 0.62)
        # 古い葉は、縁から黄ばみ、ところどころに茶色い染みができる
        dry = ease(0.075, 0.0, rim + 0.040 * noise(spot, 7, 3, kind + 20)) * old
        tone = mix(tone, hue('#a2762f'), dry * 0.75)
        stain = ease(0.52, 0.72, noise(spot, 5.5, 2, kind + 31)) * old
        tone = mix(tone, hue('#6b431f'), stain * 0.7)
        cut = (slice(kind // 2 * n, (kind // 2 + 1) * n), slice(kind % 2 * n, (kind % 2 + 1) * n))
        whole[cut] = tone.reshape(n, n, 3)
        rough[cut] = (0.44 + 0.12 * net + 0.30 * np.maximum(dry, stain) + 0.10 * trunk).reshape(n, n)
        high[cut] = (0.020 * swell - 0.010 * trunk - 0.0022 * twig + 0.0030 * net).reshape(n, n)
    # 茎：たての筋の入った、灰茶の皮
    grain = noise(spot, (30, 2.4, 1), 4, 3)
    cut = (slice(n, SIZE), slice(n, SIZE))
    whole[cut] = mix(hue('#4b3a28'), hue('#93795a'), np.clip(0.45 + 0.6 * grain, 0, 1)).reshape(n, n, 3)
    rough[cut], high[cut] = 0.9, (0.012 * grain).reshape(n, n)
    step = 1.5 / n
    slope = np.stack([-np.gradient(high, axis=1) / step, -np.gradient(high, axis=0) / step, np.ones_like(high)], -1)
    for k in (n - 1, n):  # 4 つの絵の境目は、つなげない
        slope[k, :, :2] = slope[:, k, :2] = 0
    return dress('leaf', whole, slope / np.linalg.norm(slope, axis=-1, keepdims=True), rough, coarse=2)


class Vine:
    """茎と葉を集めて、1 つの形にする"""

    def __init__(self):
        self.verts, self.faces, self.uv, self.move = [], [], [], []

    def stalk(self, line, thick, loose, sides=6):
        """茎。loose は、根もとと先の揺れやすさ"""
        line = np.asarray(line, float)
        o, long_ = len(self.verts), 0
        for k, p in enumerate(line):
            way = unit(line[min(k + 1, len(line) - 1)] - line[max(k - 1, 0)])
            one = unit(np.cross(way, (0.3, 1, 0.1)))
            two = np.cross(way, one)
            t = k / (len(line) - 1)
            long_ += np.linalg.norm(p - line[max(k - 1, 0)])
            for i in range(sides):
                a = i / sides * math.tau
                self.verts.append(p + (one * math.cos(a) + two * math.sin(a)) * (thick[0] + (thick[1] - thick[0]) * t))
                self.uv.append((0.52 + 0.46 * (0.5 - 0.5 * math.cos(a)), 0.52 + (long_ * 1.6) % 0.46))
                self.move.append((0.5, loose[0] + (loose[1] - loose[0]) * t, 0.5))
        for k in range(len(line) - 1):
            for i in range(sides):
                a, b = o + k * sides + i, o + k * sides + (i + 1) % sides
                self.faces.append((a, b, b + sides, a + sides))

    def leaf(self, root, tip, up, size, kind=None, stem=0.45):
        """葉 1 枚。root は茎の上、tip は葉先の向き、up は表の向き。stem は、葉柄の長さ（葉の大きさに対する割合）"""
        tip, up = unit(tip), np.asarray(up, float)
        up = unit(up - tip * (up @ tip))
        side = np.cross(tip, up)
        kind = int(RNG.choice(3, p=(0.5, 0.32, 0.18))) if kind is None else kind
        phase, bright = RNG.random(), RNG.uniform(0.15, 0.95)
        base = np.asarray(root) + unit(tip * 0.55 + up * 0.75) * size * stem
        if stem:
            self.stalk([root, (np.asarray(root) + base) / 2 + up * size * 0.05, base], (size * 0.028, size * 0.020), (0, 0.25), 4)
        fold, droop, wave, twist = RNG.uniform(0.10, 0.30), RNG.uniform(0.10, 0.42), RNG.uniform(0.02, 0.055), RNG.uniform(0, 6)
        line = np.concatenate([HALF, (HALF[1:-1] * (-1, 1))[::-1]])
        line = line * (1 + RNG.uniform(-0.035, 0.035, (len(line), 1)))
        o, n = len(self.verts), len(line)
        for q in [CORE, *(CORE + (line - CORE) * 0.52), *line]:
            x, y = q
            r = math.hypot(x, y)
            z = fold * abs(x) - droop * r * r + wave * math.sin(9 * math.atan2(x, y) + twist) * r
            self.verts.append(base + (side * x + tip * y + up * z) * size)
            self.uv.append(patch(kind, q))
            self.move.append((phase, 0.25 + 0.75 * min(1, max(0, y) * 0.8 + abs(x) * 0.5), bright))
        for i in range(n):
            j = (i + 1) % n
            self.faces += [(o, o + 1 + j, o + 1 + i), (o + 1 + i, o + 1 + j, o + 1 + n + j, o + 1 + n + i)]

    def made(self, name, mat):
        one = mesh(name, np.array(self.verts).tolist(), self.faces, [mat], smooth=True)
        layer = one.data.uv_layers.new(name='uv')
        for loop in one.data.loops:
            layer.data[loop.index].uv = self.uv[loop.vertex_index]
        colours(one, 'Color', np.array(self.move, np.float32))
        return one


def strand(long_, seed):
    """上から垂れる 1 本。葉は互い違いに付き、表を手前（-y）へ向けて、先を下げる"""
    global RNG
    RNG = np.random.default_rng(seed)
    v = Vine()
    knots = np.cumsum(np.concatenate([[(0, 0, 0)], [(RNG.normal(0, 0.020), RNG.normal(0, 0.014), -long_ / 9) for _ in range(9)]]), 0)
    knots[:, :2] -= np.linspace(0, 1, 10)[:, None] * knots[-1, :2] * 0.6
    rows = np.column_stack([np.linspace(0, 1, 10), knots])
    at = lambda t: between(rows, np.asarray(t, float))
    v.stalk([at(t) for t in np.linspace(0, 1, 22)], (0.0052, 0.0014), (0, 0.10))
    k, t = 0, 0.02
    while t < 1:
        size = RNG.uniform(0.074, 0.112) * (1 - 0.48 * t ** 1.8)
        a = k * 2.5 + RNG.normal(0, 0.5)
        out = np.array([math.cos(a), -0.55 + 0.5 * math.sin(a), 0])
        v.leaf(at(t), out * 0.75 + (0, 0, -RNG.uniform(0.7, 1.4)), np.array([out[0] * 0.35, -1.0, RNG.uniform(0.35, 0.95)]) + RNG.normal(0, 0.22, 3), size)
        if k % 5 == 2 and t < 0.8:
            # 脇へ出る、短い枝
            way = unit(out * (1, 0.6, 0) + (0, 0, -0.75))
            reach = RNG.uniform(0.11, 0.24)
            line = [at(t) + way * reach * q - np.array([0, 0, 0.35]) * reach * q * q for q in np.linspace(0, 1, 6)]
            v.stalk(line, (0.0026, 0.0010), (0.05, 0.30), 5)
            for i, q in enumerate((0.35, 0.58, 0.80, 1.0)):
                side = np.cross(way, (0, -1, 0)) * (1 if i % 2 else -1)
                v.leaf(at(t) + (np.array(line[-1]) - line[0]) * q, side * 0.8 * (q < 1) + way * 0.6 + (0, 0, -0.6), np.array([0, -1, 0.6]) + RNG.normal(0, 0.25, 3), size * (0.86 - 0.3 * q))
        k += 1
        t += RNG.uniform(0.026, 0.044) / long_
    return v


def sprig():
    """口からはみ出す小枝。根もと（口の中）が原点で、-y へ出て、先が垂れる"""
    global RNG
    RNG = np.random.default_rng(5)
    v = Vine()
    line = [np.array([0.012 * math.sin(q * 3), -0.21 * q, -0.10 * q * q]) for q in np.linspace(0, 1, 9)]
    v.stalk(line, (0.0030, 0.0012), (0, 0.4), 5)
    for i, q in enumerate((0.20, 0.36, 0.52, 0.68, 0.84, 1.0)):
        p = line[round(q * 8)]
        side = np.array([1 if i % 2 else -1, 0, 0]) * (q < 1)
        v.leaf(p, side * 0.9 + (0, -0.75, -0.55), np.array([side[0] * 0.4, -0.25, 1.0]) + RNG.normal(0, 0.18, 3), 0.078 * (1.05 - 0.3 * q), stem=0.25)
    return v


def main():
    start()
    mat = skin()
    made = [strand(1.10, 3).made('strand-0', mat), strand(0.86, 8).made('strand-1', mat), strand(0.62, 21).made('strand-2', mat), sprig().made('sprig', mat)]
    one = Vine()
    one.leaf((0, 0, 0), (0, -1, 0), (0, 0, 1), 0.085, 0, stem=0.3)
    made.append(one.made('leaf', mat))
    print('TRIS', {one.name: sum(len(p.vertices) - 2 for p in one.data.polygons) for one in made})
    ship('last-strands', made, views=(), colours=True)
    if os.environ.get('SHOTS'):
        for x, one in zip((-0.55, -0.15, 0.22, 0.60, 0.60), made):
            one.location = (x, 0, 0 if one.name.startswith('strand') else -0.35 if one.name == 'sprig' else -0.75)
        look(os.path.join(os.environ['SHOTS'], 'strands'), made, [(0, 4), (180, 4)], 1100)


main()
