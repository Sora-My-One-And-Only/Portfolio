"""
The Last of Us の世界の大通りをおおう草木を、はじめから自分で作る：左の建物の壁をはう つた・背の高い草・春の花。葉も花びらも、1 枚ずつ本物の面。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_overgrowth.py -- [ivy | reed | bloom]
できたら: node scripts/pack-models.mjs last ivy reed bloom
"""
import math
import sys
from pathlib import Path

import numpy as np
from mathutils import Vector

sys.path.insert(0, str(Path(__file__).parent))
from kit import arguments, start  # noqa: E402
from craft import ship  # noqa: E402
from downtown import face  # noqa: E402
from heap import Heap  # noqa: E402
from make_plants import RND, TAU, UP, Leaves, blade, flat, oval_leaf, paint, spread_out  # noqa: E402
from make_street import BAY, CORNER, LEFT, WEST  # noqa: E402
from make_trees import BARK, GREENS, Creeper, foliage  # noqa: E402

# 3 つに分かれた葉。何万枚も置くので、6 枚の三角だけで作る
TRIDENT = ([(0, 0.32, 0.03), (0, 0, 0), (0.46, 0.10, -0.06), (0.22, 0.40, 0.0), (0, 1.0, -0.12), (-0.22, 0.40, 0.0), (-0.46, 0.10, -0.06)],
           [(0, 1, 2), (0, 2, 3), (0, 3, 4), (0, 4, 5), (0, 5, 6), (0, 6, 1)])


def ivy():
    """左の建物の つた。店先をふさがないよう、柱だけを伝って上がり、2 階から上で広がる"""
    rng = np.random.default_rng(31)
    # 柱ごとの、株の数と、伸びる長さ（m）
    lots = ((4, 11), (2, 7), (6, 13), (3, 8), (5, 12), (6, 11), (3, 7), (5, 11))
    starts = [(k * BAY + rng.uniform(-0.30, 0.30), 0, math.pi / 2 + rng.normal(0, 0.12), long_ * rng.uniform(0.6, 1.1)) for k, (many, long_) in enumerate(lots) for _ in range(many)]
    # 2 階の帯を伝って、横へ流れる枝
    starts += [(x, 4.9, a, rng.uniform(2, 5)) for x in np.arange(0.5, 31, 2.1) for a in (0.35, math.pi - 0.35)]
    shut = [(k * BAY + 0.44, (k + 1) * BAY - 0.44, -1, 4.42) for k in range(7)]
    one = Creeper(12, 7 * BAY, 15.6, starts, leaf=(0.12, 0.25), dense=1.9, holes=shut)
    seat = np.array(face((LEFT, WEST), (LEFT, CORNER)))
    move, turn = (lambda p: seat[:3, :3] @ np.asarray(p) + seat[:3, 3]), (lambda v: seat[:3, :3] @ np.asarray(v))
    # 店先に入りこんだ葉は、写真の前に出てしまうので、まばらにする
    inside = lambda p: any(l < p[0] < r and p[2] < u for l, r, _, u in shut)
    spots = [(move(at), turn(tip), turn(up), size, kind, tone) for at, tip, up, size, kind, tone in one.spots if not inside(at) or rng.random() < 0.12]
    h = Heap(4)
    h.skin('vine', tint=(0.42, 0.33, 0.25), **BARK)
    for path, depth in one.stems:
        if depth > 1:
            continue
        n = len(path)
        h.pipe('vine', [move(p) for p in path[::2]], [(0.026 if depth == 0 else 0.013) * (1 - 0.75 * k / n) for k in range(0, n, 2)], 4 if depth == 0 else 3, caps=False)
    h.send('last-ivy', depth=0, views=((75, 6), (120, 10)), also=[foliage('Ivy', spots, [TRIDENT], GREENS, (0.075, 0.155, 0.030))])


def reed():
    """腰まで伸びた草。先はしなって黄ばみ、ところどころに穂が立つ"""
    mat, n = paint('reed', [[(0.022, 0.042, 0.010), (0.080, 0.145, 0.026), (0.200, 0.270, 0.060)], [(0.030, 0.044, 0.012), (0.120, 0.170, 0.036), (0.340, 0.340, 0.110)], [(0.070, 0.054, 0.020), (0.260, 0.200, 0.080), (0.470, 0.370, 0.170)]])
    made = []
    for name, count, tall, out, heads in (('full', 30, 0.72, 0.11, 4), ('loose', 22, 0.60, 0.15, 2), ('high', 20, 0.92, 0.08, 5), ('low', 30, 0.42, 0.15, 0)):
        leaves = Leaves(n)
        for _ in range(count):
            a, r, h = RND.random() * TAU, RND.random() ** 0.6 * out, tall * RND.uniform(0.5, 1.08)
            blade(leaves, flat(a, r), h, h * RND.uniform(0.18, 0.75), a + RND.uniform(-0.9, 0.9), RND.uniform(0.0050, 0.0095), RND.choices((0, 1, 2), (6, 4, 1))[0], 5, RND.uniform(0.05, 0.40))
        for _ in range(heads):
            # 穂：細い茎の先に、互い違いの小枝が垂れる
            a, h, lean = RND.random() * TAU, tall * RND.uniform(1.05, 1.35), RND.uniform(0.06, 0.24)
            foot = flat(RND.random() * TAU, RND.random() * out * 0.6)
            line = lambda t: foot + flat(a, h * lean * t * t) + UP * h * t
            leaves.stem([line(t / 3) for t in range(4)], 0.0022, 2)
            for k in range(11):
                t = 0.72 + 0.28 * k / 10
                size = 0.075 * (1.15 - t) / 0.43 + 0.018
                side = flat(k * 2.4 + a) * 0.8 + UP * 0.7
                leaves.ribbon([line(t), line(t) + side * size * 0.55, line(t) + side * size + flat(k * 2.4 + a, size * 0.3) - UP * size * 0.35], [0.0016, 0.0050, 0], flat(k * 2.4 + a + 1.57), 2, 0.0, 0.5)
        made.append(leaves.done(name, mat))
    return spread_out(made, 0.9)


def bloom():
    """春の花：白いひな菊・青むらさきの花の穂・黄色い花・うす桃の花"""
    mat, n = paint('bloom', [[(0.024, 0.052, 0.014), (0.070, 0.150, 0.030), (0.130, 0.230, 0.050)], [(0.46, 0.50, 0.34), (0.80, 0.80, 0.74), (0.88, 0.88, 0.84)], [(0.44, 0.22, 0.012), (0.78, 0.47, 0.020), (0.90, 0.63, 0.045)],
                              [(0.090, 0.050, 0.210), (0.220, 0.130, 0.480), (0.400, 0.290, 0.700)], [(0.42, 0.10, 0.20), (0.72, 0.29, 0.42), (0.84, 0.54, 0.60)]])
    GREEN, WHITE, YELLOW, VIOLET, PINK = range(5)

    def petal(leaves, at, out, long_, wide, kind, sag):
        out = Vector(out).normalized()
        side = out.cross(UP).normalized() if abs(out.z) < 0.97 else Vector((1, 0, 0))
        leaves.ribbon([at + out * long_ * t - UP * long_ * sag * t * t for t in (0, 0.62, 1.0)], [wide * 0.30, wide, wide * 0.55], side, kind, 0.0, 0.15, 1.0)

    def heart(leaves, at, up, radius, kind):
        side = up.orthogonal().normalized()
        other = up.cross(side)
        rim = [leaves.add(at + (side * math.cos(k * TAU / 7) + other * math.sin(k * TAU / 7)) * radius, (kind + 0.5) / n, 0.2) for k in range(7)]
        top = leaves.add(at + up * radius * 0.62, (kind + 0.5) / n, 0.9)
        leaves.faces += [(rim[k], rim[(k + 1) % 7], top) for k in range(7)]

    def stalk(leaves, tall, a, r, lean):
        foot = flat(a, r)
        line = lambda t: foot + flat(a, tall * lean * t * t) + UP * tall * t
        leaves.stem([line(t / 3) for t in range(4)], 0.0024, GREEN)
        return line

    def open_(leaves, line, a, petals, long_, wide, kind, sag, core):
        """上を向いて開いた、1 輪"""
        top = line(1.0)
        up = (UP + flat(a, RND.uniform(0.1, 0.55))).normalized()
        side = up.orthogonal().normalized()
        other = up.cross(side)
        turn = RND.random() * TAU
        for k in range(petals):
            b = turn + k * TAU / petals
            petal(leaves, top, side * math.cos(b) + other * math.sin(b) + up * 0.18, long_ * RND.uniform(0.88, 1.08), wide, kind, sag)
        heart(leaves, top + up * 0.002, up, core, YELLOW)

    made = []
    for name, kind in (('daisy', WHITE), ('lupin', VIOLET), ('gold', YELLOW), ('rose', PINK)):
        leaves = Leaves(n)
        many = {'daisy': 8, 'lupin': 5, 'gold': 9, 'rose': 6}[name]
        for i in range(many):
            a, r = i * 2.4 + RND.uniform(-0.3, 0.3), 0.02 + 0.10 * math.sqrt(i / many)
            if name == 'lupin':
                line = stalk(leaves, RND.uniform(0.34, 0.52), a, r, RND.uniform(0.05, 0.22))
                for k in range(26):
                    t = 0.46 + 0.54 * k / 25
                    petal(leaves, line(t), flat(k * 2.4) + UP * (0.25 + 0.9 * (t > 0.92)), 0.030 * (1.35 - t) / 0.6 + 0.006, 0.0085, kind, -0.35)
            else:
                line = stalk(leaves, RND.uniform(0.20, 0.36), a, r, RND.uniform(0.08, 0.34))
                open_(leaves, line, a, *{'daisy': (13, 0.030, 0.0050, kind, 0.12, 0.0095), 'gold': (6, 0.022, 0.0100, kind, -0.35, 0.0060), 'rose': (8, 0.036, 0.0130, kind, 0.10, 0.0085)}[name])
            for k in range(3):
                t = RND.uniform(0.12, 0.6)
                oval_leaf(leaves, line(t), flat(RND.random() * TAU) + UP * 0.6, RND.uniform(0.05, 0.09), 0.010, GREEN, 0.35, 0.0)
        for _ in range(10):
            a, h = RND.random() * TAU, RND.uniform(0.12, 0.26)
            blade(leaves, flat(a, RND.random() * 0.10), h, h * RND.uniform(0.3, 0.9), a, 0.0045, GREEN, 3, 0.3)
        made.append(leaves.done(name, mat))
    return spread_out(made, 0.6)


if __name__ == '__main__':
    for name in arguments() or ('ivy', 'reed', 'bloom'):
        start()
        if name == 'ivy':
            ivy()
        else:
            ship(f'last-{name}', {'reed': reed, 'bloom': bloom}[name](), ((10, 14), (30, 40)))
