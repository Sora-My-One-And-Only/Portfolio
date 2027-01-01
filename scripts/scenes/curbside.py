"""
アメリカの町の歩道と車道に置かれた物：信号・街灯・消火栓・パーキングメーター・郵便ポスト・新聞の箱・れんがの山（防護柵は roadblock.py）。
どれも、原点は底の真ん中（信号は上の付け根）で、手前（-y）が表。質感は downtown.py の skins に、ここの paints を足して使う
"""
import math

import numpy as np

from downtown import letters
from heap import R, T, TAU


def paints(h):
    """塗った鉄（はがれとさびは、絵のほうに描いてある。染める色は、塗りにだけ掛かる。src/lib/stage/clad.ts）と、日に焼けた樹脂"""
    h.skin('post', 'street_paint', 1.15, (0.030, 0.082, 0.205), 1.0, vary=0.05)
    h.skin('amber', 'street_paint', 1.0, (0.62, 0.36, 0.045), 1.0, vary=0.06)
    h.skin('azure', None, tint=(0.070, 0.215, 0.330), rough=0.62, vary=0.05)
    return h


def signal(h, lights=3):
    """ぶら下がった信号機。原点は、上の付け根。表は -y"""
    t = 0.30 * lights + 0.10
    h.box('amber', (-0.17, -0.11, -t - 0.10), (0.17, 0.11, -0.10), 0.02)
    h.pipe('iron', [(0, 0, 0.05), (0, 0, -0.12)], 0.03, 7)
    for back in (0, 180):
        with h.at(R('Z', back)):
            for k in range(lights):
                z = -0.28 - k * 0.30
                with h.at(T(0, -0.11, z), R('X', 90)):
                    h.lathe(('red', 'yellow', 'green')[k], [(0.105, 0.0), (0.08, 0.022), (0, 0.034)], 14, tone=0.55)
                    h.lathe('black', [(0.118, -0.01), (0.122, 0.16), (0.112, 0.16), (0.108, 0.0)], 12, start=-25, end=205)
            h.box('black', (-0.27, -0.10, -t - 0.20), (0.27, -0.092, 0.0), 0.01)


def pole(h, tall, r=0.075, key='zinc', base=True):
    """街灯や信号の柱。上ほど細い"""
    h.lathe(key, [(r * 1.2, 0.70), (r * 1.14, 1.4), (r, tall * 0.5), (r * 0.72, tall)], 12)
    if base:
        h.lathe(key, [(r * 2.4, 0), (r * 2.4, 0.10), (r * 1.9, 0.16), (r * 1.7, 0.55), (r * 1.2, 0.68)], 12)


def streetlamp(h, tall=6.4, reach=1.9):
    """腕の付いた街灯。腕は -y へ伸びる"""
    pole(h, tall, 0.085)
    arm = [(0, 0, tall - 0.1), (0, -reach * 0.25, tall + 0.32), (0, -reach * 0.65, tall + 0.50), (0, -reach, tall + 0.46)]
    h.pipe('zinc', arm, 0.038, 8)
    h.box('zinc', (-0.13, -reach - 0.55, tall + 0.36), (0.13, -reach + 0.10, tall + 0.52), 0.04)
    h.box('dust', (-0.10, -reach - 0.50, tall + 0.33), (0.10, -reach + 0.02, tall + 0.362), 0.02)


def hydrant(h, key='scarlet'):
    """消火栓"""
    h.lathe(key, [(0.0, 0), (0.17, 0), (0.17, 0.035), (0.115, 0.05), (0.105, 0.10), (0.105, 0.46), (0.135, 0.475), (0.135, 0.515), (0.115, 0.53), (0.105, 0.60), (0.075, 0.665), (0.035, 0.695), (0.035, 0.735), (0, 0.735)], 16)
    for a, r, z, out in ((90, 0.045, 0.40, 0.16), (-90, 0.045, 0.40, 0.16), (0, 0.062, 0.36, 0.17)):
        with h.at(T(0, 0, z), R('Z', a), R('X', 90)):
            h.lathe(key, [(r, 0.05), (r, out - 0.03), (r * 1.28, out - 0.03), (r * 1.28, out + 0.015), (r * 0.5, out + 0.03), (r * 0.5, out + 0.06), (0, out + 0.06)], 10)


def meter(h):
    """パーキングメーター。下の箱で硬貨を受け、丸い窓の中には、時間切れの赤い札が立っている"""
    h.lathe('zinc', [(0.05, 0), (0.05, 0.02), (0.032, 0.03), (0.032, 1.05), (0.052, 1.06), (0.052, 1.11), (0.04, 1.12)], 10)
    h.box('zinc', (-0.078, -0.062, 1.11), (0.078, 0.062, 1.25), 0.018)
    dome = lambda r, low: [(-r, low), (r, low)] + [(math.cos(a) * r, 1.32 + math.sin(a) * r) for a in np.linspace(0, math.pi, 9)]
    with h.at(T(0, 0.052, 0)):
        h.prism('zinc', dome(0.098, 1.245), 0.104, [dome(0.074, 1.30)], round_=0.014)
    for turn in (0, 180):
        with h.at(R('Z', turn)):
            ink(h, 'pale', -0.074, 0.074, 1.30, 1.394, -0.022, 0.9)
            ink(h, 'red', -0.050, 0.020, 1.31, 1.352, -0.026)
            ink(h, 'black', -0.060, 0.060, 1.362, 1.370, -0.026)
    h.box('black', (-0.045, -0.068, 1.20), (-0.035, -0.060, 1.235), 0)
    with h.at(T(0.030, -0.060, 1.18), R('X', 90)):
        h.lathe('zinc', [(0.026, 0), (0.024, 0.018), (0, 0.020)], 10)
        h.box('zinc', (-0.024, -0.005, 0.018), (0.024, 0.005, 0.034), 0.003)


def ink(h, key, l, r, d, u, y, tone=None):
    """表を向いた、1 枚の四角。紙に刷った帯や、奥の板に使う"""
    h.add(key, [(l, y, d), (r, y, d), (r, y, u), (l, y, u)], [(0, 1, 2, 3)], None, False, tone)


def paper(h, w, t, thick=0.03, lit=1.0, fine=True):
    """二つ折りの新聞。遠くから見るだけなので、題字・見出し・写真・段の並びを、濃さの違う帯で見せる。lit は、箱の中で沈まないよう、明るくしておく割合。寝かせて置く物では、段の細い線がちらつくので、fine を切る"""
    h.box('pale', (-w / 2, 0, 0), (w / 2, thick, t), 0.004, tone=np.array([0.92, 0.82, 0.62]) * lit)
    for key, l, r, d, u, tone in (('black', -0.43, 0.43, 0.85, 0.95, 1.6), ('black', -0.43, 0.43, 0.80, 0.81, 2), ('dust', -0.43, 0.10, 0.40, 0.74, 1.5), ('black', -0.43, 0.10, 0.29, 0.35, 2),
                                  *(('sash', 0.16, 0.43, z, z + 0.022, 0.6) for z in np.arange(0.08, 0.74, 0.055)), *(('sash', -0.43, 0.10, z, z + 0.022, 0.6) for z in (0.08, 0.135, 0.19))):
        if fine or key != 'sash':
            ink(h, key, l * w, r * w, d * t, u * t, -0.002, tone * (lit if key == 'dust' else 1))


def bolts(h, spots, z, r=0.016):
    for x, y in spots:
        with h.at(T(x, y, z)):
            h.lathe('iron', [(r, 0), (r, r * 0.8), (0, r)], 6)


def corners(w, low, high, r=0.0, n=4):
    """角を丸めた四角の輪郭"""
    if not r:
        return [(-w, low), (w, low), (w, high), (-w, high)]
    turns = ((w - r, low + r, -90), (w - r, high - r, 0), (r - w, high - r, 90), (r - w, low + r, 180))
    return [(x + math.cos(math.radians(a + 90 * i / n)) * r, z + math.sin(math.radians(a + 90 * i / n)) * r) for x, z, a in turns for i in range(n + 1)]


def coinbox(h, key, tall=0.62, opened=0, wide_head=False, name='NEWS'):
    """硬貨を入れて開ける、鉄の新聞箱。opened は、下の蝶番で手前へ倒れた扉の角度"""
    w, d, low = 0.25, 0.21, 0.42
    h.box('black', (-0.19, -0.17, 0), (0.19, 0.17, 0.025), 0.008)
    h.box('black', (-0.06, -0.06, 0.02), (0.06, 0.06, low), 0.010)
    bolts(h, [(x, y) for x in (-0.15, 0.15) for y in (-0.13, 0.13)], 0.025)
    top = low + tall
    # 前の開いた箱。奥の板は、扉のすき間からのぞく
    with h.at(T(0, d, 0)):
        h.prism(key, corners(w, low, top), 2 * d, [corners(w - 0.03, low + 0.03, top - 0.03)], round_=0.012)
    h.box(key, (-w + 0.02, d - 0.03, low + 0.02), (w - 0.02, d - 0.008, top - 0.02), 0, tone=0.5)
    # 扉：下は店の名の板、上は窓。窓の奥に、最後の日の新聞が 1 部
    with h.at(T(0, -d - 0.006, low), R('X', opened)):
        with h.at(T(0, 0.012, 0)):
            h.prism(key, corners(w - 0.008, 0.008, tall - 0.008), 0.034, [corners(w - 0.055, 0.20, tall - 0.075)], round_=0.009)
        h.box(key, (-w + 0.05, -0.030, 0.045), (w - 0.05, -0.018, 0.165), 0.006, tone=0.8)
        letters(h, name, 'pale', 0.078, (0, 0.066), 0.78, 0.036, squeeze=1.12)
        h.pipe('zinc', [(-0.12, -0.02, tall - 0.040), (-0.12, -0.062, tall - 0.040), (0.12, -0.062, tall - 0.040), (0.12, -0.02, tall - 0.040)], 0.012, 6)
        for x in (-0.15, 0.15):
            h.pipe('iron', [(x - 0.05, -0.012, 0.0), (x + 0.05, -0.012, 0.0)], 0.013, 6)
        if opened:
            # 倒れた扉の裏に、1 部すべり落ちている
            with h.at(T(0.03, 0.045, 0.16), R('Z', 180), R('Y', 9)):
                paper(h, 0.33, 0.40, fine=False)
        else:
            with h.at(T(0, 0.02, 0.17)):
                paper(h, 2 * w - 0.10, tall - 0.24, lit=2.0)
    if opened:
        for k, (tilt, slide) in enumerate(((0, 0), (4, 0.01), (-3, -0.012), (9, 0.02))):
            with h.at(T(slide, -0.03 + slide, low + 0.032 + k * 0.026), R('Z', tilt)):
                h.box('pale', (-0.17, -0.15, 0), (0.17, 0.17, 0.024), 0.006, tone=np.array([0.80, 0.70, 0.50]) * (1 - 0.06 * k), crook=0.004)
    # 硬貨を受ける頭。前の板は、上ほど奥へ寝ている
    left, wide = (-0.23, 0.46) if wide_head else (-0.02, 0.26)
    with h.at(T(left, 0, top), R('Z', 90)):
        h.prism(key, [(-0.16, 0), (0.15, 0), (0.15, 0.21), (-0.07, 0.21), (-0.16, 0.12)], wide, round_=0.012)
    with h.at(T(left + wide / 2, -0.16, top)):
        h.box('zinc', (-0.075, -0.008, 0.018), (0.075, 0.004, 0.104), 0.004)
        ink(h, 'dark', -0.052, -0.004, 0.030, 0.066, -0.0095)
        with h.at(T(0.040, -0.008, 0.060), R('X', 90)):
            h.lathe('zinc', [(0.017, 0), (0.015, 0.012), (0, 0.014)], 8)
    with h.at(T(left + wide / 2, -0.115, top + 0.165), R('X', -45)):
        h.box('pale', (-0.085, -0.006, -0.042), (0.030, 0.004, 0.042), 0.003, tone=0.85)
        for z in (-0.018, 0.004, 0.022):
            ink(h, 'black', -0.075, 0.015, z, z + 0.009, -0.0075)
        h.box('zinc', (0.050, -0.010, -0.036), (0.085, 0.004, 0.036), 0.004)
        ink(h, 'black', 0.064, 0.071, -0.022, 0.022, -0.0115)


def giveaway(h, key='azure'):
    """ただで配る冊子の、樹脂の箱。角が丸く、すそが開き、上に札が立つ。口には、残った冊子が倒れている"""
    w, d = 0.23, 0.21
    with h.at(T(0, d + 0.02, 0)):
        h.prism(key, corners(w + 0.025, 0, 0.12, 0.03), 2 * d + 0.04, round_=0.028)
    with h.at(T(0, d, 0)):
        h.prism(key, corners(w, 0.10, 0.98, 0.055), 2 * d, [corners(w - 0.045, 0.47, 0.90, 0.035)], round_=0.026)
    ink(h, 'dark', -w + 0.03, w - 0.03, 0.44, 0.93, d - 0.02)
    # 口の下の、浮き出た枠
    with h.at(T(0, -d + 0.008, 0)):
        h.prism(key, corners(w - 0.045, 0.17, 0.40, 0.03), 0.020, round_=0.010, tone=1.25)
    letters(h, 'FREE', 'pale', 0.085, (0, 0.245), 0.85, d + 0.018, squeeze=1.1)
    with h.at(T(0, 0.10, 0)):
        h.prism(key, corners(w - 0.015, 0.95, 1.17, 0.045), 0.055, round_=0.014, tone=0.9)
    ink(h, 'pale', -w + 0.055, w - 0.055, 1.02, 1.13, 0.043, 0.8)
    ink(h, 'black', -w + 0.085, w - 0.085, 1.06, 1.09, 0.041)
    # 透明なふたは割れて、蝶番の棒だけが残る
    h.pipe('black', [(-w + 0.05, -d + 0.03, 0.885), (w - 0.05, -d + 0.03, 0.885)], 0.010, 6)
    for x, lean, tone in ((-0.09, -9, 1.7), (0.05, 7, 1.3), (0.07, 13, 1.5)):
        with h.at(T(x, -0.14 + 0.03 * lean / 13, 0.475), R('Y', lean), R('X', -12)):
            h.box('pale', (-0.085, 0, 0), (0.085, 0.012, 0.27), 0.003, tone=tone)
            ink(h, 'red' if lean > 0 else 'green', -0.075, 0.075, 0.18, 0.25, -0.002, 1.6)
            ink(h, 'dust', -0.075, 0.075, 0.03, 0.16, -0.002, 2)


def mailbox(h):
    """上が丸い、青い郵便ポスト。手前へ倒す口・集める時刻の札・錠の付いた下の扉・横腹に、うさぎの丸い印"""
    w, d, low, top = 0.62, 0.56, 0.17, 1.14
    def side(more=0.0):
        r = d / 2 + more
        return [(-r, low - more), (r, low - more)] + [(math.cos(a) * r, top - d / 2 + math.sin(a) * r) for a in np.linspace(0, math.pi, 15)]
    # 胴は、ふちの立った 2 枚の横板で、はさんである。端の点が横板に埋まると、陰りが胴ぜんたいへ広がって黒くなるので、間にも点を置く
    across, around = np.array((-0.5, -0.4, 0, 0.4, 0.5)) * (w - 0.066), [*side()[1:], side()[0], side()[1]]
    # 絵は、丸い背にも続けて巻く（面の向きごとに貼ると、はがれた所が、途中で切れる）。手前では、上が上になる
    reach = -np.cumsum([0.0, *(math.dist(a, b) for a, b in zip(around, around[1:]))])
    row = lambda v: round(v * (len(around) - 1))
    h.grid('post', lambda u, v: (across[round(u * 4)], *around[row(v)]), 4, len(around) - 1, flip=True, loose=True, uv=lambda u, v: (across[round(u * 4)], reach[row(v)]))
    for x in (-w / 2, w / 2 - 0.032):
        with h.at(T(x, 0, 0), R('Z', 90)):
            h.prism('post', side(0.014), 0.032, round_=0.007, loose=False)
    for x in (-w / 2 + 0.05, w / 2 - 0.05):
        for y in (-d / 2 + 0.05, d / 2 - 0.05):
            h.box('post', (x - 0.028, y - 0.028, 0.01), (x + 0.028, y + 0.028, low + 0.02), 0.006, tone=0.8)
            h.box('iron', (x - 0.05, y - 0.05, 0), (x + 0.05, y + 0.05, 0.014), 0.004)
    # 手前へ倒す口と、取っ手
    shut = -d / 2
    h.box('post', (-w / 2 + 0.05, shut - 0.026, top - 0.40), (w / 2 - 0.05, shut + 0.02, top - 0.20), 0.010, tone=1.25)
    h.pipe('post', [(-0.13, shut - 0.02, top - 0.245), (-0.12, shut - 0.075, top - 0.255), (0.12, shut - 0.075, top - 0.255), (0.13, shut - 0.02, top - 0.245)], 0.013, 6, tone=1.3)
    h.pipe('iron', [(-w / 2 + 0.05, shut - 0.016, top - 0.41), (w / 2 - 0.05, shut - 0.016, top - 0.41)], 0.010, 6)
    # 集める時刻の札
    h.box('pale', (-0.10, shut - 0.012, 0.565), (0.10, shut, 0.685), 0.003, tone=0.95)
    for k, z in enumerate((0.58, 0.60, 0.62, 0.65)):
        ink(h, 'black', -0.08, 0.02 + 0.06 * (k == 3), z, z + 0.008 + 0.010 * (k == 3), shut - 0.0135)
    # 下の扉と錠
    h.box('post', (-w / 2 + 0.07, shut - 0.012, 0.21), (w / 2 - 0.07, shut + 0.01, 0.53), 0.006, tone=0.86)
    with h.at(T(0.17, shut - 0.012, 0.40), R('X', 90)):
        h.lathe('zinc', [(0.022, 0), (0.020, 0.010), (0, 0.012)], 10)
    for z in (0.27, 0.47):
        h.pipe('iron', [(-w / 2 + 0.07, shut - 0.012, z - 0.035), (-w / 2 + 0.07, shut - 0.012, z + 0.035)], 0.010, 6)
    # 横腹の印
    for turn in (90, -90):
        with h.at(R('Z', turn), T(0, -w / 2, 0.62)):
            emblem(h, 0.135)


def emblem(h, r):
    """白い丸に、うさぎの顔"""
    round_ = lambda x, z, a, b, turn=0, n=14: [(x + math.cos(t) * a * math.cos(turn) - math.sin(t) * b * math.sin(turn), z + math.cos(t) * a * math.sin(turn) + math.sin(t) * b * math.cos(turn)) for t in np.arange(n) * TAU / n]
    h.prism('pale', round_(0, 0, r, r, n=22), 0.005, tone=0.95, back=False)
    for x, z, a, b, turn in ((0, -0.22, 0.44, 0.38, 0), (-0.21, 0.36, 0.13, 0.36, 0.16), (0.21, 0.36, 0.13, 0.36, -0.16)):
        h.prism('azure', round_(x * r, z * r, a * r, b * r, turn), 0.008, tone=0.42, back=False)


def rubble(h, count, spread, high=0.5, key='brick', size=(0.21, 0.10, 0.065), slabs=0):
    """くずれ落ちた、れんがの山。原点は、山の真ん中"""
    for _ in range(count):
        r, a = abs(h.rng.normal(0, 0.45)), h.rng.uniform(0, TAU)
        z = high * math.exp(-(r / 0.45) ** 2) * h.rng.uniform(0.2, 1.0)
        with h.at(T(math.cos(a) * r * spread, math.sin(a) * r * spread, z), R('Z', h.rng.uniform(0, 360)), R('X', h.rng.normal(0, 30)), R('Y', h.rng.normal(0, 30))):
            k = h.rng.uniform(0.5, 1.0)
            h.box(key, (-size[0] / 2 * k, -size[1] / 2, -size[2] / 2), (size[0] / 2 * k, size[1] / 2, size[2] / 2), 0.006)
    for _ in range(slabs):
        r, a = h.rng.uniform(0.1, 0.8), h.rng.uniform(0, TAU)
        with h.at(T(math.cos(a) * r * spread, math.sin(a) * r * spread, high * 0.4), R('Z', h.rng.uniform(0, 360)), R('X', h.rng.uniform(-35, 35))):
            w, d = h.rng.uniform(0.3, 0.7), h.rng.uniform(0.2, 0.5)
            h.box('cement', (-w, -d, -0.07), (w, d, 0.07), 0.03, crook=0.06)
