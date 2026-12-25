"""
バイオハザード RE:4 の世界の、朝の海にひそむもの：うさぎの耳のようなひれを持つ、大きな山椒魚。
口を少し開けた姿（上下へ OPEN 度ずつ）で書き出す。歯まで含めて、上のあごは z > 0、下のあごは z < 0 に分かれるので、
サイトの側は、z の向きを見て、あごの付け根から、さらに開いたり閉じたりできる（lib/stage/rescue/lurker.ts の数と、そろえる）。
長さは m、鼻の先が原点の近く、正面が -y。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_lurker.py
できたら: node scripts/pack-models.mjs rescue lurker
"""
import math
import random
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
import bpy  # noqa: E402
from craft import QUICK, Skin, craft, look, pipe, plain  # noqa: E402
from kit import mesh, start  # noqa: E402
from rocks import fbm  # noqa: E402

TAU = math.tau
RNG = np.random.default_rng(8)
# あごの付け根までの長さと、頭の終わり、体の終わり
HINGE, TAIL, OPEN = 2.35, 7.4, 20


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def wide(s):
    """鼻の先から s だけ奥での、半分の幅。平たく、横に広い頭のあと、首で一度くびれて、尾へ細くなる"""
    head = 1.36 * (1 - np.exp(-(s / 0.60) ** 0.82))
    return head * (1 - 0.20 * smooth(2.2, 3.1, s)) * (1 - 0.93 * smooth(3.6, TAIL + 0.6, s) ** 0.9)


def tall(s):
    """口の合わせ目から、背までの高さ"""
    return (0.62 * (1 - np.exp(-(s / 0.75) ** 0.9)) + 0.34 * smooth(1.2, 3.2, s)) * (1 - 0.88 * smooth(3.8, TAIL + 0.6, s))


def deep(s):
    """口の合わせ目から、のどまでの深さ"""
    return (0.46 * (1 - np.exp(-(s / 0.55) ** 0.9)) + 0.32 * smooth(1.4, 3.2, s)) * (1 - 0.88 * smooth(3.8, TAIL + 0.6, s))


def part(obj, up, angle=OPEN):
    """あごを、付け根から回す。付け根のうしろは、動かさない"""
    at = np.empty(len(obj.data.vertices) * 3)
    obj.data.vertices.foreach_get('co', at)
    at = at.reshape(-1, 3)
    turn = up * math.radians(angle) * (1 - smooth(HINGE - 1.0, HINGE, at[:, 1]))
    y, z = at[:, 1] - HINGE, at[:, 2].copy()
    at[:, 1], at[:, 2] = HINGE + y * np.cos(turn) + z * np.sin(turn), z * np.cos(turn) - y * np.sin(turn)
    obj.data.vertices.foreach_set('co', at.astype(np.float32).ravel())
    obj.data.update()


def hide():
    """ぬれた皮：黒っぽい茶に、うすい斑。いぼと、横に走るしわ"""
    s = Skin('hide', (0.062, 0.044, 0.030), 0.30)
    patch = s.ramp(s.noise(1.5, 6, 0.6), 0.48, 0.62)
    s.paint((0.155, 0.105, 0.058), patch).paint((0.020, 0.015, 0.012), s.ramp(s.noise(3.6, 5), 0.56, 0.70))
    under = s.add('ShaderNodeSeparateXYZ', {0: s.add('ShaderNodeNewGeometry', out='Position')}, out=2)
    s.paint((0.30, 0.235, 0.165), s.math('MULTIPLY', s.ramp(under, -0.05, -0.45), 0.85))
    warts = s.math('MULTIPLY', s.ramp(s.cells(7.5, 'F1'), 0.34, 0.05), s.ramp(s.noise(1.1, 4), 0.42, 0.58))
    s.paint((0.21, 0.15, 0.090), s.math('MULTIPLY', warts, 0.6)).raise_(warts, 0.030)
    s.raise_(s.ramp(s.cells((16, 16, 16)), 0.0, 0.10), 0.006).raise_(s.noise((2.2, 2.2, 12), 5, 0.7), 0.050)
    s.dull(0.16, s.ramp(s.noise(5, 5), 0.42, 0.62))
    return s.grime((0.010, 0.007, 0.006), 0.25, 0.7, 3).done()


def gum():
    """口の中：血の色の肉。奥ほど暗い"""
    s = Skin('gum', (0.36, 0.095, 0.080), 0.22)
    s.paint((0.56, 0.24, 0.20), s.ramp(s.noise(3.0, 5, 0.5), 0.50, 0.68)).paint((0.17, 0.030, 0.034), s.ramp(s.noise((9, 9, 1.6), 5, 0.4), 0.50, 0.66))
    along = s.add('ShaderNodeSeparateXYZ', {0: s.add('ShaderNodeNewGeometry', out='Position')}, out=1)
    s.paint((0.010, 0.003, 0.004), s.ramp(along, 1.25, 2.30))
    return s.raise_(s.noise((8, 8, 1.4), 5, 0.4), 0.035).raise_(s.noise(26, 4), 0.004).done()


def ivory():
    s = Skin('ivory', (0.62, 0.52, 0.34), 0.26)
    s.paint((0.26, 0.15, 0.070), s.ramp(s.noise((9, 9, 2), 5), 0.48, 0.66))
    return s.raise_(s.noise((26, 26, 3), 4), 0.005).grime((0.12, 0.035, 0.022), 0.10, 0.9, 6).done()


def loft(name, rows, mat, flip=False, closed=False):
    """点の列を、順につないだ面"""
    n = len(rows[0])
    verts = [tuple(p) for row in rows for p in row]
    faces = [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(rows) - 1) for i in range(n if closed else n - 1)]
    return mesh(name, verts, [f[::-1] for f in faces] if flip else faces, [mat], smooth=True)


def lurker():
    skin, flesh, tooth = hide(), gum(), ivory()
    # ---- 上あごから背、下あごから腹。くちびるは、口の合わせ目で、内側へ巻きこむ ----
    spans = np.concatenate([np.linspace(0, 1, 26) ** 1.7 * 1.2, np.linspace(1.2, TAIL, 58)[1:]])
    for up in (1, -1):
        before = set(bpy.data.objects)
        rows = []
        for s in spans:
            row, w, high = [], max(0.004, wide(s)), (tall if up > 0 else deep)(s)
            for a in np.linspace(0, math.pi, 41):
                c, d = math.cos(a), math.sin(a)
                x, z = w * math.copysign(abs(c) ** 0.86, c), high * d ** 0.80
                # 目の上のふくらみと、背の溝
                if up > 0:
                    z += 0.17 * math.exp(-((s - 1.02) / 0.24) ** 2 - ((abs(x) - 0.60) / 0.19) ** 2) - 0.07 * math.exp(-(x / 0.13) ** 2) * smooth(0.6, 1.8, s)
                # わき腹のひだ
                z += 0.045 * math.sin(s * 9 + abs(c) * 5) * d * (1 - d) * 3 * smooth(1.0, 2.6, s) * (1 - smooth(5, 7, s))
                row.append((x, s, up * z))
            rows.append(row)
        rows = np.array(rows)
        flat = rows.reshape(-1, 3)
        lumps = fbm(flat, 1.7, 5, 2 + up) * 0.050 * smooth(0.0, 0.5, flat[:, 1]) + fbm(flat, 5.5, 4, 6 + up) * 0.013
        away = flat - np.stack([flat[:, 0] * 0.4, flat[:, 1], np.zeros(len(flat))], 1)
        away /= np.linalg.norm(away, axis=1)[:, None] + 1e-6
        keep = smooth(0.0, 0.12, np.abs(flat[:, 2]))
        rows = (flat + away * (lumps * keep)[:, None]).reshape(rows.shape)
        loft('hide', rows, skin, flip=up < 0)
        # くちびる：太い縁
        rim = [(wide(s) * side, s, 0.0) for side, run in ((-1, np.linspace(HINGE, 0, 40)), (1, np.linspace(0, HINGE, 40)[1:])) for s in run]
        rim = [(x * 0.985, y + 0.012, up * (0.030 + 0.012 * math.sin(k * 0.9))) for k, (x, y, _) in enumerate(rim)]
        pipe('lip', rim, [0.052 + 0.010 * math.sin(k * 1.3 + up) for k in range(len(rim))], skin, 10)
        # 口の中の面。のどへ向かって、すぼまる
        inner = []
        for s in np.linspace(0.10, HINGE + 0.05, 26):
            t = s / HINGE
            w = max(0.02, wide(s) - 0.06) * (1 - 0.72 * smooth(0.62, 1.0, t))
            high = max(0.0, (tall if up > 0 else deep)(s) - 0.10) * 0.80 * (1 - 0.5 * smooth(0.7, 1.0, t))
            ridge = [0.02 * math.sin(s * 15) * math.sin(a) if up > 0 else 0 for a in np.linspace(0, math.pi, 25)]
            inner.append([(w * math.cos(a), s, up * (high * math.sin(a) ** 0.75 + 0.012) + ridge[i]) for i, a in enumerate(np.linspace(0, math.pi, 25))])
        loft('gum', inner, flesh, flip=up > 0)
        # 歯：外の列は大きく、内の列は小さい。どれも、奥へ曲がる
        for row, (inset, count, size) in enumerate(((0.085, 38, 0.215), (0.215, 30, 0.125))):
            run = np.linspace(0, 1, 400)
            path = np.array([(math.copysign(max(0.0, wide(abs(2 * t - 1) * HINGE * 0.90) - inset), 2 * t - 1), abs(2 * t - 1) * HINGE * 0.90 + inset * (1 - abs(2 * t - 1))) for t in run])
            reach = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))])
            for k in range(count):
                d = (k + 0.5 + RNG.uniform(-0.18, 0.18)) / count * reach[-1]
                x, y = np.interp(d, reach, path[:, 0]), np.interp(d, reach, path[:, 1])
                big = size * RNG.uniform(0.62, 1.25) * (1 - 0.45 * smooth(0.9, 2.1, y))
                back = np.array([-x * 0.22, 0.30, 0.0]) * big
                foot, tip = np.array([x, y, up * 0.055]), np.array([x, y, 0.055 * up - up * big]) + back
                mid = (foot + tip) / 2 - back * 0.35
                line = [tuple((1 - t) ** 2 * foot + 2 * t * (1 - t) * mid + t * t * tip) for t in np.linspace(0, 1, 6)]
                pipe('tooth', line, [big * 0.21, big * 0.20, big * 0.165, big * 0.12, big * 0.065, big * 0.008], tooth, 8)
        for one in set(bpy.data.objects) - before:
            part(one, up)
    # ---- 舌 ----
    tongue = []
    for s in np.linspace(0.42, 2.0, 18):
        t = (s - 0.42) / 1.58
        w, high = 0.52 * math.sin(math.pi * min(1, t * 1.15 + 0.12)) ** 0.55 + 0.02, 0.17
        tongue.append([(w * math.cos(a), s, -0.235 + 0.05 * math.sin(t * 3) + high * math.sin(a) * (1 - 0.35 * math.exp(-(math.cos(a) / 0.18) ** 2)) * min(1, t * 6 + 0.1)) for a in np.linspace(0, TAU, 25)[:-1]])
    part(loft('tongue', tongue, flesh, flip=True, closed=True), -1)
    # ---- 耳のような、長いひれ ----
    before = set(bpy.data.objects)
    for side in (-1, 1):
        rows, spine = [], []
        for t in np.linspace(0, 1, 22):
            spine.append(np.array([side * (0.46 + 0.50 * t), 1.60 + 1.55 * t ** 1.2, 0.62 + 1.55 * math.sin(t * 1.7) - 0.42 * t * t]))
        for k, p in enumerate(spine):
            t = k / 21
            way = spine[min(21, k + 1)] - spine[max(0, k - 1)]
            way /= np.linalg.norm(way)
            out = np.cross(way, (side * 0.35, -0.55, 0.78))
            out /= np.linalg.norm(out)
            up = np.cross(out, way)
            w, thick = 0.25 * math.sin(math.pi * min(1, 0.22 + t * 0.80)) ** 0.75 + 0.012, 0.045 + 0.13 * (1 - smooth(0.0, 0.22, t)) - 0.030 * t
            row = []
            for a in np.linspace(0, TAU, 29)[:-1]:
                frill = 0.022 * math.sin(k * 1.7 + side) * max(0, abs(math.cos(a)) - 0.7) / 0.3
                # 内側は、耳のようにくぼむ
                cup = -0.055 * math.sin(a) ** 2 * (1 if math.sin(a) > 0 else 0) * math.sin(math.pi * min(1, t + 0.1))
                row.append(p + out * w * math.cos(a) + up * (thick * math.sin(a) + cup + frill))
            rows.append(row)
        loft('fin', rows, skin, flip=side > 0, closed=True)
    # ---- 目：小さく、かたほうは白くにごり、かたほうは赤い ----
    for side, key, colour, glow in ((-1, 'blind', (0.62, 0.60, 0.50), None), (1, 'red', (0.50, 0.020, 0.012), (1.0, 0.05, 0.03))):
        eye = plain(key, colour, 0.12, 0.0, glow)
        n, m = 18, 9
        middle, r = np.array([side * 0.70, 0.86, tall(0.95) * 0.86 + 0.085]), 0.085
        verts = [tuple(middle + r * np.array([math.cos(TAU * i / n) * math.sin(math.pi * j / m), math.sin(TAU * i / n) * math.sin(math.pi * j / m), math.cos(math.pi * j / m)])) for j in range(m + 1) for i in range(n)]
        mesh('eye', verts, [(j * n + i, (j + 1) * n + i, (j + 1) * n + (i + 1) % n, j * n + (i + 1) % n) for j in range(m) for i in range(n)], [eye], smooth=True)
    for one in set(bpy.data.objects) - before:
        part(one, 1)


random.seed(4)
start()
craft('re-lurker', lurker, 1024, views=((14, 10), (58, 22)), angle=70, shade=0.75, far=0.7)
if QUICK:
    # 大きく開けた姿も、見ておく
    import os
    whole = [one for one in bpy.data.objects if one.type == 'MESH']
    for one in whole:
        at = np.array([v.co[:] for v in one.data.vertices])
        turn = np.where(at[:, 2] > 0, 1, -1) * math.radians(26) * (1 - smooth(HINGE - 1.0, HINGE, at[:, 1]))
        y, z = at[:, 1] - HINGE, at[:, 2].copy()
        at[:, 1], at[:, 2] = HINGE + y * np.cos(turn) + z * np.sin(turn), z * np.cos(turn) - y * np.sin(turn)
        one.data.vertices.foreach_set('co', at.astype(np.float32).ravel())
        one.data.update()
    look(os.path.join(os.environ['SHOTS'], 're-lurker-open'), whole, ((3, 2), (32, 12)))
