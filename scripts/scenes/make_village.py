"""
バイオハザード RE:4 の世界の、夜の村を、はじめから自分で組む：石と板の納屋・庭先の道具・たき火の石組み・武器商人の台。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_village.py -- [farmhouse | yard | firepit | stall]
できたら: node scripts/pack-models.mjs rescue
"""
import math
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from heap import Heap, R, T, TAU  # noqa: E402
from kit import arguments, start  # noqa: E402
from rustic import barrel, boards, crate, crest, door, face, lamp, log, nailed, quoins, roof, window, woodpile, woods  # noqa: E402

# 主屋の大きさ：半幅・手前・奥・1 階の高さ・軒・棟
W, F, B, FLOOR, EAVE, TOP = 3.5, -4.6, 4.6, 2.55, 4.75, 8.3


def lights(h):
    h.skin('candle', None, tint=(0.10, 0.05, 0.02), rough=0.5, glow=((1.0, 0.40, 0.085), 0.62), vary=0)
    h.skin('flame', None, tint=(0.2, 0.1, 0.04), rough=0.5, glow=((1.0, 0.62, 0.24), 5.0), vary=0)
    h.skin('pane', None, tint=(0.65, 0.60, 0.48), rough=0.12, clear=0.22, vary=0, two=True)


def farmhouse():
    """石積みの 1 階に、縦板の 2 階。左に、外階段と木の廊下。瓦は、ところどころ抜け落ちている"""
    h = lights_on(Heap(5))
    # ---- 1 階：石の壁 ----
    front = [(1.05, 1.85, 1.05, 1.85), (3.0, 5.25, 0.0, 2.2)]
    left = [(1.9, 2.75, 1.15, 1.95), (5.4, 6.4, 0.0, 2.05)]
    corners = [(-W, F), (W, F), (W, B), (-W, B)]
    for a, b, holes in ((corners[0], corners[1], front), (corners[1], corners[2], [(5.6, 6.7, 0.0, 2.05)]), (corners[2], corners[3], [(4.4, 5.2, 1.1, 1.9)]), (corners[3], corners[0], left)):
        h.wall('stone', a, b, -0.3, FLOOR, holes, 0.5, 0.34, 'block')
    for x, y, sx, sy in ((-W, F, -1, -1), (W, F, 1, -1), (W, B, 1, 1), (-W, B, -1, 1)):
        quoins(h, x, y, sx, sy, -0.2, FLOOR)
    # 根もとの、大きな石
    for a, b in zip(corners, corners[1:] + corners[:1]):
        long_ = math.dist(a, b)
        with h.at(face(a, b)):
            u = 0.4
            while u < long_ - 0.5:
                w = h.rng.uniform(0.28, 0.7)
                if not any(l - 0.1 < u + w and u < r + 0.1 and d < 0.2 for l, r, d, _ in (front if a == corners[0] else left if a == corners[3] else [(5.6, 6.7, 0, 2)] if a == corners[1] else [])):
                    h.box('block', (u, -h.rng.uniform(0.04, 0.13), -0.25), (u + w, 0.05, h.rng.uniform(0.08, 0.30)), 0.05, crook=0.035)
                u += w + 0.02
    # 中は、暗いまま
    h.box('dark', (-W + 0.32, F + 0.32, -0.2), (W - 0.32, B - 0.32, EAVE), 0)
    # ---- 梁と柱 ----
    for x in (-W, W):
        h.box('timber', (x - 0.14, F - 0.12, FLOOR - 0.02), (x + 0.14, B + 0.12, FLOOR + 0.24), 0.02, 1, crook=0.01)
        h.box('timber', (x - 0.12, F - 0.55, EAVE - 0.05), (x + 0.12, B + 0.55, EAVE + 0.16), 0.02, 1, crook=0.01)
    for y in (F, B):
        h.box('timber', (-W - 0.35, y - 0.14, FLOOR - 0.02), (W + 0.35, y + 0.12, FLOOR + 0.24), 0.02, 0, crook=0.01)
        h.box('timber', (-W - 0.1, y - 0.12, EAVE - 0.04), (W + 0.1, y + 0.10, EAVE + 0.16), 0.02, 0, crook=0.01)
    for y in np.linspace(F + 0.45, B - 0.45, 8):
        for s in (-1, 1):
            h.box('timber', (s * (W + 0.42), y - 0.07, FLOOR + 0.02), (s * W, y + 0.07, FLOOR + 0.17), 0.012, 0)
    # ---- 2 階：縦の板 ----
    up = FLOOR + 0.22
    loft, pane = (2.75, 4.05, up + 0.12, up + 1.85), (0.95, 1.75, up + 0.75, up + 1.65)
    boards(h, corners[0], corners[1], up, EAVE, [loft, pane])
    boards(h, corners[1], corners[2], up, EAVE, [(2.0, 2.8, up + 0.6, up + 1.5)])
    boards(h, corners[2], corners[3], up, EAVE, [])
    boards(h, corners[3], corners[0], up, EAVE, [(1.6, 2.5, up, up + 1.85), (3.6, 4.4, up + 0.75, up + 1.6)])
    pitch = (TOP - EAVE) / W
    slope = lambda u: EAVE + 0.12 + (W - abs(u - W)) * pitch - 0.05
    for a, b in ((corners[0], corners[1]), (corners[2], corners[3])):
        boards(h, (a[0], a[1] - 0.06 * np.sign(-a[1])), (b[0], b[1] - 0.06 * np.sign(-b[1])), EAVE + 0.10, slope, miss=0.05)
    for x, y in ((-W, F), (W, F), (W, B), (-W, B), (-0.9, F), (0.72, F)):
        h.box('timber', (x - 0.11, y - 0.10 if y < 0 else y - 0.06, up), (x + 0.11, y + 0.06 if y < 0 else y + 0.10, EAVE), 0.016, 2, crook=0.008)
    for s, x0 in ((1, -W + 0.15), (-1, W - 0.15)):
        h.beam('timber', (x0, F - 0.075, up + 0.1), (x0 + s * 1.0, F - 0.075, EAVE - 0.05), 0.17, 0.06, (0, 1, 0), 0.01)
    # ---- 窓と戸 ----
    with h.at(face(corners[0], corners[1])):
        with h.at(T(1.05, 0.06, 1.05)):
            window(h, 0.80, 0.80, 'candle')
            nailed(h, 0.80, 0.80, 4)
        h.box('timber', (0.85, -0.07, 1.85), (2.05, 0.10, 2.05), 0.02, 0, crook=0.01)
        h.box('timber', (2.75, -0.11, 2.18), (5.5, 0.14, 2.44), 0.02, 0, crook=0.012)
        for x in (2.90, 5.22):
            h.box('timber', (x - 0.05, -0.05, 0), (x + 0.16, 0.12, 2.2), 0.016, 2)
        # 両開きの大きな戸。右は閉じ、左は手前へ開いている
        with h.at(T(4.13, 0.12, 0.04)):
            door(h, 1.06, 2.12, ring=-1)
        with h.at(T(3.06, 0.02, 0.04), R('Z', -64)):
            door(h, 1.06, 2.12)
        with h.at(T(loft[0], 0.02, loft[2])):
            w, t = loft[1] - loft[0], loft[3] - loft[2]
            door(h, w / 2 - 0.01, t, ring=0)
            with h.at(T(w / 2 + 0.01, 0, 0)):
                door(h, w / 2 - 0.01, t, ring=-1)
            h.box('timber', (-0.12, -0.08, -0.12), (w + 0.12, 0.04, 0.0), 0.012, 0)
            h.box('timber', (-0.12, -0.08, t), (w + 0.12, 0.04, t + 0.13), 0.012, 0)
        with h.at(T(pane[0], -0.02, pane[2])):
            window(h, 0.80, 0.90, 'candle', (2, 3), shutters=1)
        # 荷を上げる梁と、縄の先の鉤
        z = TOP - 1.65
        h.box('timber', (W - 0.09, -1.35, z), (W + 0.09, 0.3, z + 0.19), 0.02, 1)
        h.beam('timber', (W, -0.04, z - 0.75), (W, -0.82, z + 0.02), 0.10, 0.10, (1, 0, 0), 0.012)
        with h.at(T(W, -1.18, z - 0.13), R('Y', 90)):
            h.lathe('iron', [(0.11, -0.03), (0.13, -0.022), (0.105, -0.008), (0.105, 0.008), (0.13, 0.022), (0.11, 0.03)], 16)
        h.pipe('cloth', [(W, -1.29, z - 0.13), (W + 0.01, -1.30, z - 1.2), (W, -1.30, z - 2.5)], 0.014, 6)
        h.pipe('iron', [(W, -1.30, z - 2.5), (W, -1.30, z - 2.62), (W + 0.055, -1.30, z - 2.72), (W + 0.02, -1.30, z - 2.80), (W - 0.055, -1.30, z - 2.75), (W - 0.06, -1.30, z - 2.68)], [0.016, 0.016, 0.018, 0.016, 0.012, 0.004], 7)
        # 戸の横に下げた明かり
        h.pipe('iron', [(2.45, 0.0, 2.02), (2.45, -0.22, 2.06), (2.45, -0.36, 2.02), (2.45, -0.37, 1.97)], 0.012, 6)
        with h.at(T(2.45, -0.37, 1.56)):
            lamp(h)
    with h.at(face(corners[3], corners[0])):
        with h.at(T(1.9, 0.06, 1.15)):
            window(h, 0.85, 0.80, 'candle', (3, 1))
            for i in range(4):
                h.box('iron', (0.10 + i * 0.205, -0.03, -0.02), (0.125 + i * 0.205, -0.005, 0.82), 0.003)
        h.box('timber', (1.70, -0.07, 1.95), (2.95, 0.10, 2.14), 0.02, 0, crook=0.01)
        h.box('timber', (5.2, -0.09, 2.04), (6.6, 0.12, 2.26), 0.02, 0, crook=0.01)
        with h.at(T(5.42, 0.16, 0.02)):
            door(h, 0.96, 2.02)
        with h.at(T(1.62, 0.03, up)):
            door(h, 0.86, 1.83, ring=-1)
        with h.at(T(3.6, -0.02, up + 0.75)):
            window(h, 0.80, 0.85, 'candle', (2, 2))
    with h.at(face(corners[1], corners[2])):
        with h.at(T(5.62, 0.14, 0.02)):
            door(h, 1.06, 2.02)
        nail = T(5.55, -0.04, 0.35)
        with h.at(nail):
            nailed(h, 1.2, 1.5, 3)
        h.box('timber', (5.35, -0.09, 2.04), (6.95, 0.12, 2.27), 0.02, 0, crook=0.01)
        with h.at(T(2.0, -0.02, up + 0.6)):
            window(h, 0.80, 0.90, 'candle', (2, 2), shutters=1)
    with h.at(face(corners[2], corners[3])):
        with h.at(T(4.4, 0.06, 1.1)):
            window(h, 0.80, 0.80, 'dark')
            nailed(h, 0.80, 0.80, 3)
        h.box('timber', (4.2, -0.07, 1.90), (5.4, 0.10, 2.10), 0.02, 0, crook=0.01)
    # ---- 左の廊下と階段。屋根は、廊下の上まで長く伸びる ----
    out, y0, y1, deck = -W - 1.25, -1.0, B - 0.15, FLOOR + 0.12
    for y in np.linspace(y0 + 0.1, y1 - 0.1, 5):
        h.box('timber', (out - 0.12, y - 0.07, deck - 0.17), (-W, y + 0.07, deck), 0.014, 0)
    h.box('timber', (out - 0.06, y0, deck - 0.35), (out + 0.10, y1, deck - 0.17), 0.016, 1)
    n = 6
    for i in range(n):
        x0 = out - 0.10 + (1.25 + 0.05) * i / n
        h.box('plank', (x0 + 0.005, y0 - h.rng.uniform(0, 0.08), deck), (x0 + 1.30 / n - 0.005, y1 + h.rng.uniform(0, 0.08), deck + 0.04), 0.006, 1)
    for i, y in enumerate((y0 + 0.08, (y0 + y1) / 2, y1 - 0.08)):
        h.box('timber', (out - 0.07, y - 0.07, 0.0), (out + 0.07, y + 0.07, deck - 0.17), 0.016, 2)
        h.box('timber', (out - 0.055, y - 0.055, deck), (out + 0.055, y + 0.055, deck + 1.72), 0.014, 2)
        h.box('block', (out - 0.19, y - 0.19, -0.2), (out + 0.19, y + 0.19, 0.13), 0.04, crook=0.02)
        for s in (-1, 1):
            if 0 <= i + s < 3:
                h.beam('timber', (out, y + s * 0.05, deck + 1.16), (out, y + s * 0.62, deck + 1.72), 0.07, 0.07, (1, 0, 0), 0.01)
    h.box('timber', (out - 0.05, y0, deck + 0.90), (out + 0.05, y1, deck + 0.98), 0.012, 1)
    h.box('timber', (out - 0.04, y0, deck + 0.10), (out + 0.04, y1, deck + 0.17), 0.012, 1)
    h.box('timber', (out - 0.07, y0 - 0.1, deck + 1.70), (out + 0.07, y1 + 0.3, deck + 1.85), 0.014, 1)
    for y in np.arange(y0 + 0.28, y1 - 0.15, 0.19):
        if h.rng.random() > 0.10:
            with h.at(T(out, y, deck + 0.14), R('X', h.rng.normal(0, 1.6))):
                h.box('board', (-0.018, -0.032, 0), (0.018, 0.032, 0.80), 0.006, 2)
    steps = 11
    foot = y0 - 2.75
    for s in (0.06, 1.02):
        h.beam('timber', (out + s, foot, 0.05), (out + s, y0 + 0.05, deck - 0.05), 0.075, 0.26, (0, -1, 1), 0.012)
    for i in range(steps):
        t = (i + 0.6) / steps
        h.box('plank', (out + 0.02, foot + (y0 - foot) * t - 0.13, 0.05 + (deck - 0.08) * t), (out + 1.06, foot + (y0 - foot) * t + 0.13, 0.095 + (deck - 0.08) * t), 0.008, 0, crook=0.008)
    h.beam('timber', (out + 0.02, foot + 0.05, 0.95), (out + 0.02, y0, deck + 0.94), 0.06, 0.07, (0, -1, 1), 0.010)
    for t in (0.03, 0.5):
        h.box('timber', (out - 0.02, foot + (y0 - foot) * t, 0.1 + deck * t), (out + 0.06, foot + (y0 - foot) * t + 0.08, 0.98 + deck * t), 0.010, 2)
    # 廊下の下に積んだ薪と、樽と、手すりにかけた布
    with h.at(T(-W - 0.02, 3.95, 0), R('Z', -90)):
        woodpile(h, 2.35, 1.25, 0.62)
    with h.at(T(out + 0.42, 0.15, 0)):
        barrel(h)
    h.grid('cloth', lambda u, v: (out - 0.06 - 0.05 * math.sin(v * 3) * (v > 0.12) + 0.10 * (v < 0.12) * (1 - v / 0.12) + 0.02 * math.sin(u * 15 + v * 3), 1.5 + u * 1.15, deck + 1.0 - max(0, v - 0.1) * 0.95 + 0.015 * math.sin(u * 9)), 14, 8, uv=lambda u, v: (u * 1.15, v * 1.0))
    # ---- 屋根 ----
    over, low = 0.62, 0.45
    eave_r = EAVE + 0.14 - low * pitch
    far_l = 1.62
    eave_l = EAVE + 0.14 - far_l * pitch * 0.42
    hip = EAVE + 0.14
    roof(h, ((W + low, F - over, eave_r), (W + low, B + over, eave_r)), ((0, F - over, TOP + 0.12), (0, B + over, TOP + 0.12)), bare=((0.72, 0.34, 0.09),))
    roof(h, ((-W, B + over, hip), (-W, F - over, hip)), ((0, B + over, TOP + 0.12), (0, F - over, TOP + 0.12)), bare=((0.80, 0.52, 0.11), (0.30, 0.2, 0.06)))
    roof(h, ((-W - far_l, B + over, eave_l), (-W - far_l, y0 - 0.45, eave_l)), ((-W + 0.12, B + over, hip + 0.06), (-W + 0.12, y0 - 0.45, hip + 0.06)))
    roof(h, ((-W - low, y0 - 0.45, eave_r), (-W - low, F - over, eave_r)), ((-W + 0.12, y0 - 0.45, hip + 0.06), (-W + 0.12, F - over, hip + 0.06)))
    crest(h, (0, F - over - 0.05, TOP + 0.15), (0, B + over + 0.05, TOP + 0.15))
    # 垂木と、破風の板。瓦の裏は、板で受ける
    for y in np.linspace(F - over + 0.12, B + over - 0.12, 15):
        for s, reach in ((1, W + low + 0.06), (-1, W + (far_l if y > y0 - 0.4 else low) + 0.06)):
            if s > 0 or y <= y0 - 0.4:
                h.beam('timber', (s * reach, y, TOP + 0.02 - reach * pitch), (0, y, TOP + 0.02), 0.09, 0.12, (0, 0, 1), 0.01)
            else:
                h.beam('timber', (-W, y, hip - 0.07), (0, y, TOP + 0.02), 0.09, 0.12, (0, 0, 1), 0.01)
                h.beam('timber', (-reach, y, eave_l - 0.10), (-W + 0.1, y, hip - 0.04), 0.09, 0.11, (0, 0, 1), 0.01)
    for y in (F - over, B + over):
        for s in (-1, 1):
            h.beam('timber', (s * (W + low + 0.05), y, TOP + 0.02 - (W + low + 0.05) * pitch), (0, y, TOP + 0.05), 0.05, 0.24, (0, 0, 1), 0.012)
    # 石の煙突
    with h.at(T(1.55, 1.9, 0)):
        h.wall('stone', (-0.42, -0.34), (0.42, -0.34), 5.2, 9.0)
        h.wall('stone', (0.42, -0.34), (0.42, 0.34), 5.2, 9.0)
        h.wall('stone', (0.42, 0.34), (-0.42, 0.34), 5.2, 9.0)
        h.wall('stone', (-0.42, 0.34), (-0.42, -0.34), 5.2, 9.0)
        for z, w in ((8.86, 0.07), (9.0, 0.11)):
            h.box('block', (-0.42 - w, -0.34 - w, z), (0.42 + w, 0.34 + w, z + 0.13), 0.03, crook=0.02)
        h.box('dark', (-0.26, -0.18, 9.12), (0.26, 0.18, 9.14), 0)
    h.send('farmhouse', 1.5, 0.92, 0.0, views=((-42, 7), (138, 10), (-85, 4)))


def lights_on(h):
    woods(h)
    lights(h)
    return h


def firepit():
    """石で囲んだたき火。燃えて黒くなった薪が、真ん中で組んである"""
    h = lights_on(Heap(3))
    h.skin('burnt', 'bark_brown_02', 0.4, (0.055, 0.045, 0.042), 1.0, bump=1.6, vary=0.2)
    h.skin('ember', None, tint=(0.05, 0.02, 0.01), rough=1.0, glow=((1.0, 0.22, 0.03), 2.4), vary=0)
    h.skin('ash', 'sand_02', 0.7, (0.20, 0.19, 0.185), 1.0, vary=0.1)
    for i in range(13):
        a = TAU * i / 13 + h.rng.uniform(-0.06, 0.06)
        w, d, t = h.rng.uniform(0.13, 0.19), h.rng.uniform(0.09, 0.14), h.rng.uniform(0.12, 0.22)
        with h.at(T(math.cos(a) * 0.72, math.sin(a) * 0.72, 0), R('Z', math.degrees(a) + 90 + h.rng.uniform(-10, 10)), R('X', h.rng.uniform(-9, 9)), R('Y', h.rng.uniform(-8, 8))):
            h.box('block', (-w, -d, -0.10), (w, d, t), 0.055, crook=0.045, tone=0.75)
    h.lathe('ash', [(0.70, -0.02), (0.45, 0.05), (0.2, 0.09), (0, 0.10)], 20, wobble=0.08)
    for i in range(9):
        a, r = h.rng.uniform(0, TAU), h.rng.uniform(0.05, 0.32)
        with h.at(T(math.cos(a) * r, math.sin(a) * r, 0.09), R('Z', h.rng.uniform(0, 180)), R('X', h.rng.uniform(-20, 20))):
            h.box('ember', (-0.07, -0.035, -0.02), (0.07, 0.035, 0.022), 0.01, crook=0.012)
    for i in range(6):
        a = TAU * i / 6 + h.rng.uniform(-0.2, 0.2)
        b = a + math.pi + h.rng.uniform(-0.5, 0.5)
        foot, head = (math.cos(a) * 0.50, math.sin(a) * 0.50, 0.08), (math.cos(b) * 0.10, math.sin(b) * 0.10, h.rng.uniform(0.34, 0.50))
        h.pipe('burnt', [foot, tuple((np.array(foot) + head) / 2 + h.rng.normal(0, 0.02, 3)), head], [0.062, 0.055, 0.040], 8, wobble=0.10)
    for i in range(4):
        a = h.rng.uniform(0, TAU)
        h.pipe('burnt', [(math.cos(a) * 0.55, math.sin(a) * 0.55, 0.06), (math.cos(a + 2.2) * 0.42, math.sin(a + 2.2) * 0.42, 0.12)], [0.040, 0.030], 7, wobble=0.12)
    h.send('firepit', 0.6, 0.9, 0.0, views=((20, 25), (200, 35)))


def wheel(h, radius=0.62, spokes=10):
    """荷車の車輪。軸が y の向き。原点は、軸"""
    n = 28
    ring = lambda r0, r1, w, key: [h.add(key, [(math.cos(q) * r, y, math.sin(q) * r) for q in (TAU * i / n + 0.004, TAU * (i + 1) / n - 0.004) for r in (r0, r1) for y in (-w, w)], [(0, 1, 5, 4), (2, 6, 7, 3), (0, 4, 6, 2), (1, 3, 7, 5)]) for i in range(n)]
    ring(radius - 0.075, radius, 0.035, 'timber')
    ring(radius, radius + 0.012, 0.030, 'iron')
    with h.at(R('X', 90)):
        h.lathe('timber', [(0, -0.12), (0.05, -0.12), (0.075, -0.09), (0.088, 0), (0.075, 0.09), (0.05, 0.12), (0, 0.12)], 14)
        for z in (-0.075, 0.075):
            h.lathe('iron', [(0.080, z - 0.012), (0.086, z - 0.012), (0.086, z + 0.012), (0.080, z + 0.012)], 14)
    for i in range(spokes):
        a = TAU * i / spokes
        h.beam('timber', (math.cos(a) * 0.07, 0, math.sin(a) * 0.07), (math.cos(a) * (radius - 0.07), 0, math.sin(a) * (radius - 0.07)), 0.034, 0.046, (0, 1, 0), 0.008)


def tool(h, kind, long_=1.45):
    """柄の長い道具。柄が z の向き、原点は柄の下の端"""
    h.pipe('cut', [(0, 0, 0), (0.008, 0, long_ * 0.5), (0, 0, long_)], [0.017, 0.016, 0.018], 7, tone=0.7)
    if kind == 'fork':
        h.pipe('iron', [(0, 0, long_ - 0.06), (0, 0, long_ + 0.08)], [0.020, 0.012], 7)
        for x in (-0.10, -0.034, 0.034, 0.10):
            h.pipe('iron', [(0, 0, long_ + 0.04), (x * 0.8, 0.01, long_ + 0.10), (x, -0.02, long_ + 0.26), (x, -0.045, long_ + 0.44)], [0.009, 0.0085, 0.007, 0.002], 6)
    if kind == 'axe':
        with h.at(T(0, 0.012, long_ - 0.13)):
            h.prism('iron', [(-0.045, 0.0), (0.05, -0.005), (0.12, -0.05), (0.185, -0.075), (0.205, 0.03), (0.185, 0.135), (0.12, 0.10), (0.05, 0.07), (-0.045, 0.075)], 0.024, round_=0.009)


def yard():
    """庭先：切り株と斧・薪の山・荷車・干し草・柵・腰かけの丸太・転がった樽と桶"""
    h = lights_on(Heap(8))
    # たき火（-5.3, -6.1）のまわり
    log(h, (-6.9, -5.35, 0.17), (-6.35, -4.35, 0.18), 0.19, 12)
    log(h, (-4.35, -7.45, 0.16), (-3.3, -7.1, 0.17), 0.18, 12)
    with h.at(T(-3.75, -5.55, 0), R('Z', 20)):
        h.lathe('bark', [(0.33, -0.06), (0.285, 0.05), (0.262, 0.25), (0.268, 0.46)], 14, wobble=0.05)
        h.lathe('cut', [(0.268, 0.46), (0.16, 0.462), (0, 0.462)], 14)
        with h.at(T(0.03, 0.02, 0.50), R('Y', -52), R('Z', 12), T(0.02, 0, -0.72)):
            tool(h, 'axe', 0.78)
        for i in range(7):
            a, r = h.rng.uniform(0, TAU), h.rng.uniform(0.42, 0.95)
            with h.at(T(math.cos(a) * r, math.sin(a) * r, 0.05), R('Z', h.rng.uniform(0, 360)), R('X', h.rng.uniform(0, 360))):
                h.prism('cut', [(math.cos(k * math.pi / 5) * 0.085, math.sin(k * math.pi / 5) * 0.085 - 0.03) for k in range(6)], 0.42, long=1)
    # 戸口の右の、木箱と樽
    with h.at(T(2.35, -5.35, 0), R('Z', 12)):
        crate(h)
    with h.at(T(2.50, -5.30, 0.58), R('Z', -14)):
        crate(h, (0.55, 0.45, 0.40))
    with h.at(T(3.25, -5.15, 0)):
        barrel(h)
    with h.at(T(3.65, -5.95, 0.33), R('Z', 35), R('X', 90), T(0, 0, -0.45)):
        barrel(h)
    # 戸口の左の、立てかけた道具と桶
    for x, kind, lean, turn in ((-2.95, 'fork', 11, 8), (-2.62, 'pole', 13, -7), (-2.42, 'fork', 10, 25)):
        with h.at(T(x, -5.15, 0), R('X', -lean), R('Y', h.rng.uniform(-5, 5)), R('Z', turn)):
            tool(h, kind)
    with h.at(T(-1.55, -5.2, 0)):
        n = 14
        for i in range(n):
            a, b = TAU * i / n + 0.01, TAU * (i + 1) / n - 0.01
            h.add('plank', [(math.cos(q) * r, math.sin(q) * r, z) for z, r in ((0, 0.135), (0.30, 0.175), (0.30, 0.160), (0.03, 0.122)) for q in (a, b)], [(0, 1, 3, 2), (2, 3, 5, 4), (4, 5, 7, 6)], None, True, None, [(q * 0.17, z) for z in (0, 0.3, 0.32, 0.6) for q in (a, b)])
        h.lathe('dark', [(0.15, 0.20), (0, 0.20)], n)
        for z, r in ((0.05, 0.146), (0.24, 0.172)):
            h.lathe('iron', [(r, z - 0.014), (r + 0.005, z - 0.014), (r + 0.007, z + 0.014), (r + 0.002, z + 0.014)], n)
        h.pipe('iron', [(math.cos(a) * 0.17, 0.05, 0.28 + math.sin(a) * 0.17) for a in np.linspace(0, math.pi, 10)], 0.006, 5)
    # 階段の手前の、荷車。片方の車輪が外れて、傾いている
    with h.at(T(-7.6, -0.6, 0), R('Z', 24)):
        with h.at(T(0, 0, 0.50), R('Y', -7), R('X', -5)):
            for i in range(6):
                h.box('plank', (-0.62 + i * 0.207, -1.15, 0.10), (-0.42 + i * 0.207, 1.15, 0.14), 0.006, 1)
            for x in (-0.55, 0.55):
                h.box('timber', (x - 0.05, -2.3, 0.0), (x + 0.05, 1.2, 0.10), 0.012, 1)
            for y in (-1.0, 0.0, 1.0):
                h.box('timber', (-0.62, y - 0.05, 0.02), (0.62, y + 0.05, 0.10), 0.010, 0)
            for s in (-1, 1):
                for y in (-1.05, -0.35, 0.35, 1.05):
                    h.beam('timber', (s * 0.62, y, 0.05), (s * 0.74, y, 0.62), 0.05, 0.05, (0, 1, 0), 0.008)
                for z in (0.26, 0.50):
                    h.beam('board', (s * (0.64 + z * 0.2), -1.18, z + 0.05), (s * (0.64 + z * 0.2), 1.18, z + 0.05), 0.025, 0.17, (0, 0, 1), 0.006)
        h.box('timber', (-0.86, -0.05, 0.42), (0.86, 0.05, 0.52), 0.014, 0)
        with h.at(T(0.82, 0, 0.62), R('Z', 90)):
            wheel(h)
        with h.at(T(-0.95, 0.35, 0.60), R('Z', 78), R('X', 17)):
            wheel(h)
        # 荷の干し草
        for i in range(260):
            a, r = h.rng.uniform(0, TAU), h.rng.uniform(0, 1) ** 0.6
            x, y = math.cos(a) * r * 0.52, math.sin(a) * r * 0.95
            z = 0.70 + 0.55 * (1 - r * r)
            d = h.rng.normal(size=3) * (1, 1, 0.45)
            d = d / np.linalg.norm(d) * h.rng.uniform(0.16, 0.34)
            s = np.cross(d, (0, 0, 1)) * 0.045
            p = np.array([x, y, z])
            h.add('straw', [p - d - s, p - d + s, p + d + s, p + d - s, ], [(0, 1, 2, 3), (3, 2, 1, 0)])
        h.grid('straw', lambda u, v: (math.cos(u * TAU) * 0.54 * math.sin(v * 1.57 + 0.01), math.sin(u * TAU) * 0.98 * math.sin(v * 1.57 + 0.01), 0.68 + 0.56 * math.cos(v * 1.57) + 0.05 * math.sin(u * 31) * math.sin(v * 9)), 26, 7, tone=0.8, closed=True, uv=lambda u, v: (u * 4, v * 1.2))
    # 柵。ところどころ倒れている
    posts = [(-14.5, -1.2), (-13.0, 0.5), (-11.6, 2.1), (-10.4, 3.9), (-9.2, 5.6), (-8.2, 7.4)]
    for i, (x, y) in enumerate(posts):
        with h.at(T(x, y, 0), R('Z', 50), R('X', h.rng.normal(0, 5)), R('Y', h.rng.normal(0, 5))):
            h.pipe('bark', [(0, 0, -0.2), (0.01, 0, 0.6), (0, 0, 1.18)], [0.066, 0.060, 0.050], 8, wobble=0.08)
        if i:
            px, py = posts[i - 1]
            for z in (0.42, 0.88):
                if h.rng.random() < 0.85:
                    drop = h.rng.uniform(-0.35, 0.05) if h.rng.random() < 0.3 else 0
                    h.pipe('bark', [(px, py, z), ((px + x) / 2, (py + y) / 2, z - 0.03 + drop * 0.5), (x, y, z + drop)], [0.042, 0.040, 0.034], 7, wobble=0.08)
    # 裏手（武器商人の側）の樽
    with h.at(T(1.35, 6.05, 0)):
        barrel(h)
    h.send('yard', 0.9, 0.9, 0.0, views=((-30, 14), (-75, 10)))


def stall():
    """武器商人の台：幌を張った荷台と、布をかけた台、うしろの棚。品物は、別のモデルを上に置く。原点は、台の真ん中の足もと、手前が表"""
    # うしろの棚までの奥行き。台との間に、武器商人が立てるだけ空ける
    back = 1.30
    h = lights_on(Heap(12))
    h.skin('drape', 'hessian_230', 0.42, (0.115, 0.062, 0.150), 1.0, bump=0.8, vary=0.05, two=True)
    h.skin('hood', 'hessian_230', 0.7, (0.24, 0.20, 0.17), 1.0, vary=0.06, two=True)
    # 台
    for x in (-1.15, 1.15):
        for y in (-0.36, 0.36):
            h.beam('timber', (x + 0.10 * math.copysign(1, x), y * 1.25, 0), (x, y, 0.86), 0.075, 0.075, (0, 1, 0), 0.01)
        h.box('timber', (x - 0.05, -0.40, 0.80), (x + 0.05, 0.40, 0.88), 0.01, 1)
    h.box('timber', (-1.2, -0.03, 0.28), (1.2, 0.04, 0.36), 0.01, 0)
    for i in range(4):
        h.box('plank', (-1.40, -0.46 + i * 0.232, 0.88), (1.40, -0.232 + i * 0.232, 0.92), 0.006, 0, crook=0.004)
    # 台にかけた厚い布。手前に垂れて、裾が波打つ
    fold = lambda u, v: 0.035 * math.sin(u * 34 + 1.2 * math.sin(u * 7)) * max(0, v - 0.42)
    h.grid('drape', lambda u, v: (-1.22 + u * 2.44, 0.36 - 0.86 * min(1, v / 0.42) - fold(u, v), 0.926 - max(0, v - 0.42) * 1.05 - 0.02 * math.sin(u * 9) * (v > 0.9)), 84, 14, uv=lambda u, v: (u * 2.44, v * 1.6))
    # 骨組みと幌
    for x in (-1.55, 1.55):
        h.box('timber', (x - 0.045, back - 0.05, 0), (x + 0.045, back + 0.04, 2.60), 0.012, 2)
        h.box('timber', (x - 0.045, -0.85, 0), (x + 0.045, -0.76, 2.05), 0.012, 2)
        h.beam('timber', (x, -0.95, 2.03), (x, back + 0.10, 2.58), 0.07, 0.07, (0, 0, 1), 0.01)
    for y, z in ((-0.80, 2.06), (back, 2.57)):
        h.box('timber', (-1.72, y - 0.04, z), (1.72, y + 0.04, z + 0.08), 0.012, 0)
    sag = lambda u, v: 0.09 * math.sin(math.pi * (u * 3 % 1)) * math.sin(math.pi * min(1, v * 1.1))
    h.grid('hood', lambda u, v: (-1.78 + 3.56 * u, -1.05 + (back + 1.25) * v, 2.06 + 0.60 * v - sag(u, v) + 0.03), 40, 18, uv=lambda u, v: (u * 3.5, v * 2.6))
    h.grid('hood', lambda u, v: (-1.78 + 3.56 * u, -1.05 - 0.02 * math.sin(u * 40), 2.09 - 0.30 * v * (1 + 0.35 * math.cos(u * TAU * 7))), 60, 4, uv=lambda u, v: (u * 3.5, v * 0.3), flip=True)
    # うしろの板と棚。小瓶や箱が並ぶ
    for i in range(16):
        x = -1.52 + i * 0.19
        h.box('board', (x + 0.003, back, 0.10 + h.rng.uniform(-0.05, 0.03)), (x + 0.187, back + 0.025, 2.44 + h.rng.uniform(-0.05, 0.05)), 0.005, 2, tone=0.7)
    for z in (1.22, 1.68):
        h.box('plank', (-1.45, back - 0.24, z), (1.45, back, z + 0.03), 0.006, 0)
        for x in (-1.2, 0, 1.2):
            h.beam('timber', (x, back, z - 0.16), (x, back - 0.20, z), 0.03, 0.03, (1, 0, 0), 0.004)
    # 台の上の、青い火をたく鉄の鉢（火は、サイトの側で置く）
    with h.at(T(0.04, -0.12, 0.925)):
        h.lathe('iron', [(0, 0.035), (0.075, 0.038), (0.118, 0.066), (0.132, 0.100), (0.140, 0.102), (0.138, 0.092), (0.124, 0.056), (0.080, 0.024), (0, 0.020)], 26)
        for i in range(3):
            a = TAU * i / 3 + 0.4
            h.pipe('iron', [(math.cos(a) * 0.075, math.sin(a) * 0.075, 0.034), (math.cos(a) * 0.105, math.sin(a) * 0.105, 0.0)], [0.010, 0.007], 6)
        for i in range(16):
            a, r = h.rng.uniform(0, TAU), h.rng.uniform(0, 0.085)
            with h.at(T(math.cos(a) * r, math.sin(a) * r, 0.066), R('Z', h.rng.uniform(0, 180)), R('X', h.rng.uniform(-30, 30))):
                h.box('dark', (-0.028, -0.020, -0.012), (0.028, 0.020, 0.016), 0.006, crook=0.006)
    # 縁につるした明かりと、足もとの荷
    h.pipe('iron', [(-1.25, -0.82, 2.04), (-1.25, -0.82, 1.92)], 0.006, 5)
    with h.at(T(-1.25, -0.82, 1.52)):
        lamp(h)
    with h.at(T(1.95, -0.10, 0), R('Z', -12)):
        crate(h, (0.62, 0.55, 0.50))
    with h.at(T(-2.05, 0.15, 0)):
        barrel(h, 0.80, 0.30)
    h.send('stall', 0.7, 0.9, 0.0, views=((18, 9), (160, 14)))


if __name__ == '__main__':
    makers = {one.__name__: one for one in (farmhouse, yard, firepit, stall)}
    for name in arguments() or makers:
        start()
        makers[name]()
