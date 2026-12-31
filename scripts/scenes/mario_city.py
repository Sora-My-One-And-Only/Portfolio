"""
オデッセイの世界の、旅の手引きに刷られている街。はじめから自分で組む：両側の建物・劇場のひさしと縦の看板・突き当たりの塔・屋上の水おけ・渡した旗。
刷った絵にするので、質感の写真は着せず、明るい 1 色ずつで塗り、日なたと日かげの形だけを、はっきり出す。色分けの仕上げは scripts/make-mario-prints.py。
うさぎの耳が生える物（車・街灯・消火栓・かばん・郵便受け）は、ここには置かない。ページの中で、同じ物が「刷られた姿」と「本物の姿」を行き来するため（lib/stage/mario/）。

使い方: blender -b --factory-startup -P scripts/scenes/mario_city.py -- <書き出す所> <絵の名前 …> [small]
"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
import downtown
from downtown import awning, face, facade, hull, molding, wire  # noqa: E402
from heap import Heap, R, S, T  # noqa: E402
from kit import arguments, film, lamp, sky, start  # noqa: E402

EVEN = np.ones(3)               # 字は、線の継ぎ目が見えないよう、明るさをそろえる
SIDE = 10.5                     # 通りの真ん中から、両側の壁まで
WALK = 6.6                      # 通りの真ん中から、歩道のふちまで
AWNINGS = (((0.92, 0.88, 0.78), (0.80, 0.10, 0.06)), ((0.92, 0.88, 0.78), (0.03, 0.34, 0.46)), ((0.95, 0.70, 0.12), (0.92, 0.88, 0.78)), ((0.03, 0.34, 0.30), (0.92, 0.88, 0.78)))



def letters(h, text, key, tall, at=(0, 0), weight=1.05, deep=0.02, gap=1.7, **more):
    """看板の字。同じ高さの面が重なった所は黒く抜けるので、1 画ごとに、わずかに厚みを変える"""
    kept = dict(downtown.GLYPHS)
    known = [c for c in dict.fromkeys(text) if c != ' ']
    for j in range(max(len(kept[c][1]) for c in known)):
        downtown.GLYPHS.update({c: (kept[c][0], kept[c][1][j:j + 1]) for c in known})
        downtown.letters(h, text, key, tall, at, weight, deep * (1 + j * 0.16), gap, **more)
    downtown.GLYPHS.update(kept)


def skins(h, night):
    plain = lambda key, tint, rough=0.8, **more: h.skin(key, None, tint=tint, rough=rough, vary=more.pop('vary', 0.05), **more)
    plain('brick', (0.66, 0.17, 0.075)); plain('umber', (0.36, 0.11, 0.075)); plain('cream', (0.82, 0.62, 0.36)); plain('plaster', (0.86, 0.74, 0.54)); plain('teal', (0.09, 0.33, 0.36))
    plain('stone', (0.86, 0.78, 0.62)); plain('concrete', (0.62, 0.62, 0.58)); plain('cement', (0.74, 0.69, 0.58)); plain('road', (0.12, 0.14, 0.18)); plain('paint', (0.90, 0.86, 0.74)); plain('gold', (0.86, 0.52, 0.08), 0.35)
    plain('iron', (0.035, 0.045, 0.07), 0.5); plain('zinc', (0.30, 0.38, 0.42), 0.5); plain('sash', (0.88, 0.80, 0.62)); plain('dark', (0.012, 0.016, 0.028), 1.0, vary=0); plain('pale', (0.90, 0.84, 0.68))
    plain('red', (0.70, 0.045, 0.028), 0.45); plain('blue', (0.03, 0.17, 0.42), 0.5); plain('yellow', (0.90, 0.52, 0.05), 0.45); plain('black', (0.02, 0.022, 0.03), 0.5); plain('wood', (0.42, 0.20, 0.09))
    plain('cloth', (1, 1, 1), 0.9, two=True); plain('leaf', (0.05, 0.30, 0.12))
    h.skin('glass', None, tint=(0.030, 0.075, 0.11) if not night else (0.02, 0.03, 0.06), rough=0.08, vary=0.2); h.skin('dust', None, tint=(0.05, 0.10, 0.13), rough=0.12, vary=0.2)
    h.skin('lit', None, tint=(0.95, 0.62, 0.22), rough=0.6, vary=0.15, glow=((1.0, 0.50, 0.14), 1.5 if night else 0.35)); h.skin('bulb', None, tint=(1, 0.86, 0.5), rough=0.3, vary=0, glow=((1.0, 0.72, 0.30), 26 if night else 4.5))
    return h


def painted():
    """部品ごとの色（日よけの縞・旗）を、塗りに掛ける"""
    for m in bpy.data.materials:
        if not m.use_nodes or 'Principled BSDF' not in m.node_tree.nodes:
            continue
        nodes, links = m.node_tree.nodes, m.node_tree.links
        b, tone, mix = nodes['Principled BSDF'], nodes.new('ShaderNodeVertexColor'), nodes.new('ShaderNodeMix')
        tone.layer_name, mix.data_type, mix.blend_type = 'tone', 'RGBA', 'MULTIPLY'
        mix.inputs['Factor'].default_value = 1
        mix.inputs['A'].default_value = b.inputs['Base Color'].default_value
        links.new(tone.outputs['Color'], mix.inputs['B']); links.new(mix.outputs['Result'], b.inputs['Base Color'])


def shop(h, w, t, lit):
    """きれいな店先：腰の板・大きなガラス・上の小窓"""
    h.box('dark', (0, 1.5, 0), (w, 1.52, t), 0)
    h.box('wood', (0, -0.02, 0), (w, 0.16, 0.55), 0.01)
    door = w * 0.62
    for l, r in ((0.0, door), (door + 1.0, w)):
        if r - l > 0.4:
            h.box('lit' if lit else 'glass', (l + 0.08, 0.10, 0.60), (r - 0.08, 0.13, t - 0.85), 0)
            h.box('sash', (l, 0.02, 0.55), (l + 0.08, 0.18, t - 0.75), 0.01); h.box('sash', (r - 0.08, 0.02, 0.55), (r, 0.18, t - 0.75), 0.01)
    h.box('sash', (0, 0.02, t - 0.85), (w, 0.18, t - 0.75), 0.01)
    h.box('glass', (0.08, 0.10, t - 0.75), (w - 0.08, 0.13, t - 0.06), 0)
    h.box('dark', (door + 0.1, 0.4, 0.0), (door + 0.95, 0.42, t - 0.85), 0)


def house(h, a, b, key, trim, floors, wins=2.35, awn=None, hood='flat', base=4.6, lit=0.0, bare=None):
    """建物 1 つ。a から b への壁の、右側が表。bare は、窓を付けない範囲（左, 右）"""
    long_ = math.dist(a, b)
    top = base + sum(floors) + 0.95
    with h.at(face(a, b)):
        hull(h, long_, 12, top, key, base)
        n = max(1, round(long_ / 4.4)); w = long_ / n
        h.wall(key, (0, 0), (long_, 0), 0, base, [(k * w + 0.4, (k + 1) * w - 0.4, 0, base - 0.95) for k in range(n)], 0.9, 0.3, key)
        for k in range(n):
            with h.at(T(k * w + 0.4, 0, 0)):
                shop(h, w - 0.8, base - 0.95, h.rng.random() < lit)
                if awn is not None and k % 3 != 2:
                    with h.at(T(-0.15, -0.02, base - 0.75)):
                        awning(h, w - 0.5, 1.5, 0.8, AWNINGS[(awn + k) % 4], torn=0, stripe=0.36)
        molding(h, trim, 0, long_, base - 0.42, [(0.0, 0.0), (0.16, 0.05), (0.16, 0.30), (0.24, 0.38), (0.24, 0.46), (0, 0.5)])
        m = max(2, round(long_ / wins)); step = long_ / m
        seats = [(i + 0.5) * step for i in range(m)]
        holes = facade(h, long_, base, floors, seats, 1.18, 1.95, 0.72, wall=key, trim=trim, states=(0, 1, 0, 0, 0.3), keys=hood == 'flat', hood=hood, aircon=0.0, skip=(lambda x, z: bare[0] < x < bare[1]) if bare else (lambda x, z: False), bands=(0, len(floors) - 1))
        for l, r, d, u in holes:
            if h.rng.random() < lit:
                h.box('lit', (l + 0.06, 0.055, d + 0.06), (r - 0.06, 0.07, u - 0.06), 0)
    return top


def tank(h, x, y, z, k=1.0):
    """屋上の水おけ"""
    with h.at(T(x, y, z), S(k)):
        for sx in (-1, 1):
            for sy in (-1, 1):
                h.box('iron', (sx * 0.95 - 0.07, sy * 0.95 - 0.07, 0), (sx * 0.95 + 0.07, sy * 0.95 + 0.07, 2.0), 0)
        h.box('iron', (-1.3, -1.3, 1.9), (1.3, 1.3, 2.05), 0.01)
        h.lathe('wood', [(0, 2.05), (1.42, 2.05), (1.36, 4.5), (0, 4.5)], 24)
        for z_ in (2.45, 3.2, 3.95):
            h.lathe('iron', [(1.42, z_), (1.44, z_), (1.44, z_ + 0.07), (1.40, z_ + 0.07)], 24)
        h.lathe('zinc', [(1.62, 4.46), (1.62, 4.54), (0.05, 5.75), (0, 5.75)], 24)


def tower(h, x, y, wide, tall, key='cream', steps=4, spire=0.0, ribs=7, lit=0.0):
    """段々に細くなる、背の高い塔。縦の筋だけで、窓の列に見せる"""
    low, w = 0.0, wide
    for i in range(steps):
        high = tall * (0.52 + 0.48 * (i / max(1, steps - 1)) ** 0.8) if steps > 1 else tall
        h.box('blue' if key != 'teal' else 'dark', (x - w / 2 + 0.3, y - w / 2 + 0.3, low), (x + w / 2 - 0.3, y + w / 2 - 0.3, high - 1.0), 0)
        n = max(3, round(ribs * w / wide)); gap = w / n
        for k in range(n + 1):
            u = -w / 2 + k * gap
            h.box(key, (x + u - gap * 0.23, y - w / 2, low), (x + u + gap * 0.23, y - w / 2 + 0.6, high), 0)
            h.box(key, (x - w / 2, y + u - gap * 0.23, low), (x - w / 2 + 0.6, y + u + gap * 0.23, high), 0)
            h.box(key, (x + w / 2 - 0.6, y + u - gap * 0.23, low), (x + w / 2, y + u + gap * 0.23, high), 0)
        for z in np.arange(low + 3.6, high, 3.6):
            h.box(key, (x - w / 2 + 0.12, y - w / 2 + 0.12, z), (x + w / 2 - 0.12, y + w / 2 - 0.12, z + 1.15), 0)
        h.box(key, (x - w / 2 - 0.25, y - w / 2 - 0.25, high - 1.2), (x + w / 2 + 0.25, y + w / 2 + 0.25, high), 0.05)
        low, w = high, w * 0.70
    if spire:
        h.lathe('gold', [(0, 0)] if False else [(w * 0.60, 0), (w * 0.52, spire * 0.16), (w * 0.30, spire * 0.30), (w * 0.13, spire * 0.42), (w * 0.05, spire * 0.62), (0.05, spire), (0, spire)], 12)
        h.verts[-1][:, 0] += x; h.verts[-1][:, 1] += y; h.verts[-1][:, 2] += tall


def theatre(h, y, lit):
    """右側の劇場：張り出したひさしと、うさぎの形の縦の看板。縁に電球が並ぶ"""
    x = SIDE
    bulb = lambda p, r=0.085: h.lathe('bulb', [(0, -r), (r * 0.8, -r * 0.6), (r, 0), (r * 0.8, r * 0.6), (0, r)], 8) or shift(h, p)
    # ひさし
    w0, w1, y0, y1, z0, z1 = x - 4.1, x + 0.2, y, y + 9.5, 4.5, 6.3
    h.box('red', (w0, y0, z0), (w1, y1, z1), 0.05)
    for z in (z0 - 0.02, z1 - 0.14):
        h.box('gold', (w0 - 0.09, y0 - 0.09, z), (w1, y1 + 0.09, z + 0.17), 0.03)
    h.box('pale', (w0 + 0.35, y0 - 0.04, z0 + 0.36), (w1 - 0.25, y0 + 0.02, z1 - 0.36), 0.01)
    h.box('pale', (w0 - 0.04, y0 + 0.35, z0 + 0.36), (w0 + 0.02, y1 - 0.35, z1 - 0.36), 0.01)
    with h.at(T((w0 + w1) / 2, y0 - 0.04, 0)):
        letters(h, 'TONIGHT', 'black', 0.64, (-0.12, z0 + 0.58), 1.15, 0.03, tone=EVEN)
    with h.at(T(w0 - 0.04, (y0 + y1) / 2, 0), R('Z', -90)):
        letters(h, 'RABBIT', 'red', 0.78, (0, z0 + 0.52), 1.3, 0.03, tone=EVEN)
    n = 10
    for k in range(n + 1):
        for z in (z0 + 0.06, z1 - 0.05):
            bulb((w0 + (w1 - w0) * k / n, y0 - 0.12, z))
    for k in range(24):
        for z in (z0 + 0.06, z1 - 0.05):
            bulb((w0 - 0.12, y0 + (y1 - y0) * k / 23, z))
    for i in range(6):
        for j in range(12):
            bulb((w0 + 0.4 + i * 0.7, y0 + 0.45 + j * 0.78, z0 - 0.05), 0.07)
    # 縦の看板：下は長い板、上はうさぎの顔
    cx, cy, low, high = x - 1.85, y + 4.6, 7.4, 17.6
    h.box('red', (cx - 1.1, cy - 0.22, low), (cx + 1.1, cy + 0.22, high), 0.10)
    h.box('gold', (cx - 1.2, cy - 0.14, low - 0.1), (cx + 1.2, cy + 0.14, high + 0.1), 0.12)
    for i, c in enumerate('THEATER'):
        with h.at(T(cx, cy - 0.23, 0)):
            letters(h, c, 'pale', 1.08, (0, high - 1.55 - i * 1.4), 1.5, 0.05, tone=EVEN)
    for k in range(17):
        z = low + 0.15 + (high - low - 0.3) * k / 16
        bulb((cx - 1.02, cy - 0.27, z), 0.08); bulb((cx + 1.02, cy - 0.27, z), 0.08)
    disc = lambda r, u, v, a=1.0, b=1.0, turn=0.0: [(u + math.cos(turn) * math.cos(q) * r * a - math.sin(turn) * math.sin(q) * r * b, v + math.sin(turn) * math.cos(q) * r * a + math.cos(turn) * math.sin(q) * r * b) for q in np.linspace(0, math.tau, 40, endpoint=False)]
    with h.at(T(cx, cy, high + 1.5)):
        for key, big, front in (('gold', 1.0, 0.16), ('red', 0.90, 0.24)):
            with h.at(T(0, front, 0)):
                h.prism(key, disc(1.75 * big, 0, 0, 1.08, 1.0), front * 2)
                for s in (-1, 1):
                    with h.at(T(0, 0.06, 0)):
                        h.prism(key, disc(1.62, s * 0.92, 2.35, 0.36 * (1.18 if key == 'gold' else 0.92), 1.05 * (1.05 if key == 'gold' else 0.98), s * -0.20), front * 2 - 0.1)
        for s in (-1, 1):
            with h.at(T(s * 0.62, -0.22, 0.10)):
                h.prism('pale', disc(0.34, 0, 0), 0.06)
                h.prism('black', disc(0.20, 0, 0), 0.10)
        for q in np.linspace(0, math.tau, 26, endpoint=False):
            bulb((math.cos(q) * 1.72, -0.30, math.sin(q) * 1.60), 0.08) if abs(math.sin(q)) < 0.9 or q > math.pi else None
    for z in (low + 1.5, high - 1.5):
        h.box('iron', (cx + 1.1, cy - 0.06, z), (x, cy + 0.06, z + 0.12), 0)


def shift(h, p):
    """いま足した部品を、p へ動かす"""
    at = h.spot @ __import__('mathutils').Vector(p) - h.spot.translation
    h.verts[-1] += np.array(at)


def flags(h, a, b, sag=1.4, n=17):
    wire(h, a, b, sag, 0.02)
    tones = ((0.86, 0.10, 0.05), (0.95, 0.88, 0.70), (0.95, 0.60, 0.06), (0.04, 0.36, 0.55))
    a, b = np.array(a, float), np.array(b, float)
    for i in range(n):
        u0, u1 = (i + 0.18) / n, (i + 0.82) / n
        p = [a + (b - a) * u + np.array([0, 0, -4 * sag * u * (1 - u)]) for u in (u0, u1)]
        tip = (p[0] + p[1]) / 2 + np.array([0, 0.10 * math.sin(i * 2.1), -0.95])
        h.add('cloth', [p[0], p[1], tip], [(0, 1, 2)], None, True, np.array(tones[i % 4]))


def cab(h, x, y, turn=0.0, key='yellow'):
    """遠くの車。刷られたままの、小さな 1 台"""
    with h.at(T(x, y, 0), R('Z', turn)):
        with h.at(T(0.88, 0, 0), R('Z', 90)):
            h.prism(key, [(-2.15, 0.34), (2.15, 0.34), (2.2, 0.80), (1.35, 0.96), (0.80, 1.50), (-0.95, 1.50), (-1.45, 0.96), (-2.2, 0.88)], 1.76, round_=0.10)
            for s, front in ((-0.02, 0.05), (1.75, 0.05)):
                pass
        h.box('glass', (-0.70, -1.02, 0.98), (0.70, -0.72, 1.42), 0.03); h.box('glass', (-0.70, 1.02, 0.98), (0.70, 1.32, 1.42), 0.03)
        for sx in (-0.86, 0.86):
            for sy in (-1.35, 1.35):
                with h.at(T(sx, sy, 0.36), R('Y', 90)):
                    h.lathe('black', [(0, -0.11), (0.36, -0.11), (0.36, 0.11), (0, 0.11)], 16)
        h.box('pale', (-0.36, -0.16, 1.50), (0.36, 0.16, 1.70), 0.03)
        for sx in (-0.6, 0.6):
            h.box('lit', (sx - 0.16, -2.24, 0.62), (sx + 0.16, -2.18, 0.80), 0.02)


def hat(h, x, y, z, key, k=1.0, turn=0.0):
    """店に並ぶ帽子"""
    with h.at(T(x, y, z), R('Z', turn), S(k)):
        h.lathe('gold', [(0.09, 0), (0.09, 0.03), (0.02, 0.05), (0.02, 0.30), (0, 0.30)], 12)
        with h.at(T(0, 0, 0.30)):
            h.lathe(key, [(0.235, 0.0), (0.25, 0.10), (0.235, 0.20), (0.15, 0.27), (0, 0.29)], 24)
            h.lathe('pale' if key != 'pale' else 'red', [(0.242, 0.012), (0.256, 0.06), (0.252, 0.075), (0.2, 0.075)], 24)
            h.lathe(key, [(0.0, 0.012), (0.36, 0.0), (0.37, 0.012), (0.36, 0.024), (0.0, 0.03)], 28)


def pane(h, l, r, d, u, lit, bars=0, y=-0.42):
    """枠の付いた大きなガラス"""
    f = 0.10
    if lit is not None:
        h.box('lit' if lit else 'glass', (l, y + 0.10, d), (r, y + 0.13, u), 0)
    for lo, hi in (((l, y, d), (l + f, y + 0.16, u)), ((r - f, y, d), (r, y + 0.16, u)), ((l, y, d), (r, y + 0.16, d + f)), ((l, y, u - f), (r, y + 0.16, u))):
        h.box('sash', lo, hi, 0.01)
    for i in range(1, bars + 1):
        x = l + (r - l) * i / (bars + 1)
        h.box('sash', (x - 0.03, y + 0.02, d), (x + 0.03, y + 0.15, u), 0)


def fronts(h, night):
    """真正面から撮る 3 軒：宿・帽子屋・郵便局。左側の建物の 1 階に、かぶせて建てる。原点は、店の真ん中の足もと"""
    board = lambda text, key, ink, wide, z, tall, size: (h.box(key, (-wide / 2, -0.62, z), (wide / 2, -0.20, z + tall), 0.05), h.box('gold', (-wide / 2 - 0.06, -0.58, z - 0.07), (wide / 2 + 0.06, -0.20, z), 0.02), h.box('gold', (-wide / 2 - 0.06, -0.58, z + tall), (wide / 2 + 0.06, -0.20, z + tall + 0.07), 0.02), seat(text, ink, z + (tall - size) / 2, size))

    def seat(text, ink, z, size):
        with h.at(T(0, -0.62, 0)):
            letters(h, text, ink, size, (0, z), 1.35, 0.05, 2.1, tone=EVEN)

    def base(key, trim, wide, tall):
        h.box(key, (-wide / 2, -0.30, 0), (wide / 2, 0.3, tall), 0)
        for x in (-wide / 2, wide / 2):
            h.box(trim, (x - 0.32, -0.40, 0), (x + 0.32, 0.2, tall), 0.03); h.box(trim, (x - 0.42, -0.50, 0), (x + 0.42, 0.2, 0.55), 0.03); h.box(trim, (x - 0.42, -0.50, tall - 0.35), (x + 0.42, 0.2, tall), 0.03)
        h.box(trim, (-wide / 2 - 0.5, -0.62, tall), (wide / 2 + 0.5, 0.2, tall + 0.22), 0.04)

    def bush(x, y=-1.15):
        with h.at(T(x, y, 0)):
            h.lathe('pale', [(0.26, 0), (0.36, 0.52), (0.40, 0.54), (0.40, 0.62), (0.3, 0.62)], 20)
            h.pipe('wood', [(0, 0, 0.5), (0, 0, 1.3)], 0.035, 6)
            for z, r in ((1.05, 0.44), (1.85, 0.34), (2.45, 0.24)):
                h.lathe('leaf', [(0, z - r), (r * 0.7, z - r * 0.7), (r, z), (r * 0.7, z + r * 0.7), (0, z + r)], 18)

    # 宿：回り段のある入口と、赤い天蓋
    with h.at(face((-SIDE, 9.0), (-SIDE, 26.0)), T(8.5, 0, 0)):
        base('cream', 'stone', 12.4, 4.9)
        for s in (-1, 1):
            pane(h, s * 4.4 - 1.35, s * 4.4 + 1.35, 0.95, 3.7, night, 2); h.box('stone', (s * 4.4 - 1.5, -0.42, 0.78), (s * 4.4 + 1.5, -0.2, 0.95), 0.02)
            bush(s * 2.35)
            with h.at(T(s * 1.62, -0.34, 2.35)):
                h.lathe('gold', [(0.05, -0.2), (0.12, -0.16), (0.12, -0.12), (0.03, -0.1)], 12); h.lathe('bulb', [(0, -0.12), (0.12, 0.02), (0.14, 0.12), (0.09, 0.24), (0, 0.28)], 14)
        for i, w in enumerate((2.2, 1.95, 1.7)):
            h.box('stone', (-w, -1.0 + i * 0.3, i * 0.13), (w, 0, (i + 1) * 0.13), 0.02)
        h.box('dark', (-1.15, -0.27, 0.39), (1.15, -0.2, 3.3), 0)
        for s in (-1, 1):
            h.box('red', (s * 0.03, -0.34, 0.39), (s * 1.12, -0.26, 3.2), 0.02); h.box('glass', (s * 0.22, -0.36, 1.15), (s * 0.92, -0.33, 2.95), 0.0); h.box('gold', (s * 0.10, -0.42, 1.35), (s * 0.15, -0.36, 2.2), 0.01)
        h.box('red', (-2.0, -2.9, 3.42), (2.0, -0.2, 3.95), 0.06); h.box('gold', (-2.06, -2.96, 3.38), (2.06, -0.2, 3.46), 0.02); h.box('gold', (-2.06, -2.96, 3.93), (2.06, -0.2, 4.0), 0.02)
        for s in (-1, 1):
            h.pipe('gold', [(s * 1.85, -2.75, 0), (s * 1.85, -2.75, 3.4)], 0.05, 10)
        with h.at(T(0, -2.94, 0)):
            letters(h, 'HOTEL', 'pale', 0.34, (0, 3.51), 1.3, 0.03, 2.2, tone=EVEN)
        h.box('red', (-1.0, -2.6, 0.012), (1.0, -0.7, 0.03), 0)

    # 帽子屋：縞の日よけの下に、帽子がひとつずつ飾ってある
    with h.at(face((-SIDE, 35.0), (-SIDE, 56.0)), T(10.5, 0, 0)):
        base('teal', 'stone', 12.6, 5.0)
        board('HATS', 'pale', 'red', 7.2, 3.72, 1.1, 0.72)
        for l, r in ((-5.9, -1.25), (1.25, 5.9)):
            pane(h, l, r, 0.72, 3.3, None, 0, -0.44); h.box('pale', (l + 0.1, -0.21, 0.82), (r - 0.1, -0.16, 3.2), 0); h.box('wood', (l, -0.42, 0.2), (r, -0.2, 0.72), 0.02)
        for i, key in enumerate(('red', 'yellow', 'blue', 'red', 'teal', 'yellow')):
            x = (-5.0, -3.6, -2.2, 2.2, 3.6, 5.0)[i]
            hat(h, x, -0.52, 0.80 + 0.75 * (i % 2), key, 1.7); h.box('gold', (x - 0.42, -0.62, 0.74), (x + 0.42, -0.35, 0.80 + 0.75 * (i % 2)), 0.02)
        h.box('dark', (-1.0, -0.27, 0), (1.0, -0.2, 3.3), 0); h.box('red', (-0.95, -0.34, 0.05), (0.95, -0.26, 3.1), 0.02); h.box('glass', (-0.68, -0.36, 0.95), (0.68, -0.33, 2.85), 0); h.box('gold', (0.72, -0.42, 1.3), (0.78, -0.36, 1.9), 0.01)
        for l, n in ((-6.1, 0), (1.05, 0)):
            with h.at(T(l, -0.4, 3.62)):
                awning(h, 5.05, 1.5, 0.62, AWNINGS[0], torn=0, stripe=0.42)

    # 郵便局：石の柱と、まるい時計
    with h.at(face((-SIDE, 56.0), (-SIDE, 72.0)), T(8.0, 0, 0)):
        base('plaster', 'stone', 12.4, 5.2)
        board('POST', 'blue', 'pale', 6.0, 3.95, 1.0, 0.62)
        for x in (-4.6, -2.05, 2.05, 4.6):
            h.lathe('stone', [(0.34, 0), (0.34, 0.28), (0.25, 0.34), (0.22, 3.4), (0.33, 3.5), (0.33, 3.7), (0.0, 3.7)], 20); h.verts[-1] += np.array(h.spot.to_3x3() @ __import__('mathutils').Vector((x, -0.62, 0)))
        for s in (-1, 1):
            pane(h, s * 3.32 - 0.85, s * 3.32 + 0.85, 0.95, 3.3, night, 1); h.box('stone', (s * 3.32 - 1.0, -0.42, 0.78), (s * 3.32 + 1.0, -0.2, 0.95), 0.02)
        h.box('dark', (-1.2, -0.27, 0), (1.2, -0.2, 3.3), 0)
        for s in (-1, 1):
            h.box('blue', (s * 0.03, -0.34, 0.05), (s * 1.15, -0.26, 3.2), 0.02); h.box('glass', (s * 0.25, -0.36, 1.2), (s * 0.95, -0.33, 2.95), 0); h.box('gold', (s * 0.10, -0.42, 1.2), (s * 0.15, -0.36, 1.9), 0.01)
        h.box('stone', (-2.4, -1.3, 0), (2.4, 0, 0.12), 0.02)
        with h.at(T(0, -0.60, 6.15), R('X', 90)):
            h.lathe('gold', [(0, -0.12), (0.78, -0.12), (0.78, 0.10), (0.68, 0.12), (0.66, 0.05), (0, 0.05)], 36); h.lathe('pale', [(0.66, 0.06), (0, 0.06)], 36)
        for a, l, w in ((50, 0.36, 0.05), (-60, 0.52, 0.035)):
            with h.at(T(0, -0.70, 6.15), R('Y', a)):
                h.box('black', (-w, -0.02, -0.06), (w, 0.0, l), 0)


def lefts(h, lit):
    """左側の並び。表の道から見ると、日かげになる"""
    y = -9.0
    for i, (long_, key, trim, floors, awn, hood) in enumerate((
            (18, 'brick', 'stone', [3.5] * 5, 2, 'arch'), (17, 'teal', 'stone', [3.6] * 7, None, 'flat'), (21, 'cream', 'stone', [3.4] * 6, None, 'flat'), (16, 'brick', 'cream', [3.5] * 9, None, 'arch'), (26, 'plaster', 'stone', [3.6] * 7, 0, 'flat'), (20, 'brick', 'stone', [3.4] * 8, 2, 'flat'))):
        top = house(h, (-SIDE, y), (-SIDE, y + long_), key, trim, floors, 2.4, awn, hood, 4.6, lit)
        if i in (0, 2, 3):
            tank(h, -SIDE - 5, y + long_ * 0.5, top - 0.6, 1.2)
        y += long_ + (0 if i != 1 else 9)


def city(night=False, front=False):
    """front は、左側の店を正面から撮るとき。日をさえぎる右側の建物を、建てない"""
    h = skins(Heap(11), night)
    lit = 0.40 if night else 0.0
    # 道
    h.box('road', (-WALK, -14, -0.3), (WALK, 260, -0.14), 0)
    for s in (-1, 1):
        h.box('cement', (s * WALK, -14, -0.3), (s * (SIDE + 0.3), 260, 0.0), 0.02)
        h.box('stone', (s * WALK, -14, -0.3), (s * (WALK + 0.28), 260, 0.012), 0.02)
    for k in range(9):
        h.box('paint', (-WALK + 0.55 + k * 1.42, 5.2, -0.15), (-WALK + 1.25 + k * 1.42, 9.0, -0.132), 0)
    for y in np.arange(13, 200, 7.0):
        h.box('paint', (-0.09, y, -0.15), (0.09, y + 3.6, -0.132), 0)
    # 右：日なた。手前に劇場、その奥へ、色を替えて並ぶ
    if front:
        lefts(h, lit); fronts(h, night); h.whole('city'); painted()
        return
    house(h, (SIDE, 27), (SIDE, -9), 'cream', 'stone', [3.5, 3.5, 3.5, 3.3], 2.6, None, 'flat', 5.6, lit, bare=(5.5, 11.9))
    theatre(h, 13.0, lit)
    y = 27.0
    for i, (long_, key, trim, floors, awn, hood) in enumerate((
            (19, 'brick', 'stone', [3.4] * 6, 0, 'flat'), (15, 'plaster', 'stone', [3.6] * 8, 2, 'arch'), (22, 'umber', 'cream', [3.4] * 5, 1, 'flat'), (17, 'cream', 'stone', [3.5] * 9, 3, 'flat'), (24, 'brick', 'stone', [3.5] * 7, 0, 'arch'))):
        top = house(h, (SIDE, y + long_), (SIDE, y), key, trim, floors, 2.4, awn, hood, 4.6, lit)
        if i in (0, 2):
            tank(h, SIDE + 5, y + long_ * 0.55, top - 0.6, 1.25)
        y += long_ + (0 if i != 1 else 9)
    lefts(h, lit)
    # 突き当たりの塔と、まわりの高い建物
    tower(h, 0, 212, 34, 128, 'cream', 5, 34, 9)
    for x, y_, w, t, key in ((-34, 150, 22, 92, 'plaster'), (36, 160, 24, 104, 'brick'), (-58, 200, 26, 120, 'teal'), (60, 215, 28, 96, 'plaster'), (-30, 92, 16, 58, 'brick'), (31, 104, 17, 66, 'cream'), (-86, 230, 30, 84, 'cream'), (92, 240, 30, 118, 'teal')):
        tower(h, x, y_, w, t, key, 3, 0, 6)
    # 通りに渡した旗と、遠くの車
    for y_, z in ((21, 13.5), (37, 14.5), (58, 14.0), (84, 15.0)):
        flags(h, (-SIDE, y_, z), (SIDE, y_ - 2.5, z + 0.8), 1.7)
    for x, y_, turn in ((3.3, 34, 0), (-3.2, 34, 180), (3.4, 44, 0), (-3.3, 92, 180), (0.4, 98, 0), (3.6, 88, 0), (-3.4, 110, 180)):
        cab(h, x, y_, turn, 'yellow' if (x + y_) % 3 < 2.4 else 'red')
    fronts(h, night)
    h.whole('city')
    painted()


def light(night, front):
    if night:
        sky([(-1.0, (0.10, 0.035, 0.06)), (0.0, (0.98, 0.36, 0.12)), (0.12, (0.80, 0.16, 0.14)), (0.27, (0.26, 0.05, 0.22)), (0.46, (0.035, 0.035, 0.17)), (1.0, (0.012, 0.02, 0.12))], 0.62)
        lamp('SUN', 0.5, (0.45, 0.55, 1.0), (-30, -30, 40), (0, 0, 0), 0.2)
    else:
        sky([(-1.0, (0.35, 0.30, 0.24)), (0.0, (0.86, 0.90, 0.86)), (0.12, (0.52, 0.76, 0.88)), (0.45, (0.10, 0.40, 0.72)), (1.0, (0.03, 0.20, 0.52))], 0.72)
        lamp('SUN', 5.2, (1.0, 0.90, 0.72), (30, 17, 33) if front else (-26, -30, 34), (0, 0, 0), math.radians(0.6))


# 絵ごとの、昼か夜か・大きさ・カメラの場所・見る先・レンズ・ずらし
SHOTS = {
    'hotel': (False, (1500, 1200), (8.0, 17.5, 2.5), (-10.5, 17.5, 2.9), 44, (0.0, 0.10)),
    'hats': (False, (1500, 1200), (8.0, 45.5, 2.5), (-10.5, 45.5, 2.7), 44, (0.0, 0.10)),
    'post': (False, (1500, 1200), (8.0, 64.0, 2.5), (-10.5, 64.0, 2.9), 44, (0.0, 0.10)),
    'avenue': (False, (1800, 1260), (-2.6, -11.0, 1.75), (-0.6, 30, 7.2), 24, (0.0, 0.05)),
    'evening': (True, (1800, 1080), (0.0, -11.5, 1.9), (0.0, 30, 8.0), 24, (0.0, 0.05)),
}

if __name__ == '__main__':
    out, *names = arguments()
    small = 'small' in names
    for name in [n for n in names if n != 'small']:
        night, size, where, aim, lens, shift_ = SHOTS[name]
        front = where[0] > 5; start(); city(night, front); light(night, front)
        size = tuple(int(v * (0.42 if small else 1)) for v in size)
        film(f'{out}/{name}.npz', size, where, aim, lens, 40 if small else 96, None, shift_)
