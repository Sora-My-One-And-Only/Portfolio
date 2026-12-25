"""
バイオハザード RE:4 の世界の、記録を残す部屋に置く物を、はじめから自分で作る：タイプライター・燭台・石油ランプ・酒瓶・鉄帯の小箱。
長さは m、足もとが原点、正面が -y。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_desk.py -- [名前 …]
できたら: node scripts/pack-models.mjs rescue
"""
import math
import random
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).parent))
from kit import arguments, bevel, mesh, slab, start  # noqa: E402
from shapes import lathe  # noqa: E402
from craft import Skin, craft, iron, painted, pipe, plain, timber  # noqa: E402
from make_arms import brass, curve, dark, nickel, plate, rabbit, rod, words, wrapped  # noqa: E402

TAU = math.tau
RANDOM = random.Random(6)


def enamel(name='enamel', colour=(0.012, 0.012, 0.013)):
    """古いタイプライターの、つやのある黒い塗り。角は、はげて鉄が出る"""
    return painted(name, colour, 0.16, 0.0, under=(0.34, 0.31, 0.28), under_metal=0.8, radius=0.0022, amount=0.85, dirt=(0.075, 0.06, 0.045), dirty=0.75, reach=0.010, vary=0.02, scale=7, mottle=0.25)


def side(name, outline, x, thick, mat, round_=0.004):
    """縦の板。輪郭は（y, z）、x は外側の面"""
    made = plate(name, outline, thick, mat, round_)
    made.matrix_world = Matrix(((0, 1, 0, x), (1, 0, 0, 0), (0, 0, 1, 0), (0, 0, 0, 1))) @ made.matrix_world
    made.data.flip_normals()
    return made


def typewriter():
    """黒いほうろうのタイプライター。紙は、サイトの側で置く（ローラーの手前の上から、うしろへもたれる）"""
    black, gold, steel, rubber, cream, ink, inner = enamel(), brass(dirty=0.7), nickel(), painted('rubber', (0.014, 0.014, 0.014), 0.62, amount=0.15, scale=7), painted('cream', (0.66, 0.60, 0.46), 0.30, amount=0.15, radius=0.0006, dirty=0.8, reach=0.003, scale=9), dark('ink'), painted('inner', (0.012, 0.011, 0.010), 0.85, dirty=0.3)
    # ---- 枠 ----
    outline = curve([(-0.2150, 0.0100), (-0.2170, 0.0260), (-0.2000, 0.0400), (-0.1500, 0.0720), (-0.1080, 0.1020), (-0.0960, 0.1330), (-0.0820, 0.1480), (-0.0500, 0.1530)], 5) + curve([(0.0900, 0.1530), (0.1250, 0.1450), (0.1400, 0.1200), (0.1420, 0.0600), (0.1420, 0.0100)], 5)
    for s in (-1, 1):
        side('side', outline, 0.1660 if s > 0 else -0.1500, 0.0160, black, 0.0055)
        # 横の板の、金の線
        line = [(y * 0.90 - 0.003, 0.010 + (z - 0.010) * 0.86 + 0.006) for y, z in outline]
        path = [(s * 0.1664, y, z) for y, z in line]
        pipe('line', path, 0.0008, gold, 6, closed=True)
    bevel(slab('base', (-0.1520, -0.2060, 0.0060), (0.1520, 0.1350, 0.0200), black, 0), 0.004, 3)
    bevel(slab('front', (-0.1560, -0.2180, 0.0080), (0.1560, -0.2060, 0.0310), black, 0), 0.0055, 4)
    bevel(slab('back', (-0.1520, 0.1240, 0.0100), (0.1520, 0.1360, 0.1400), black, 0), 0.004, 3)
    slab('pit', (-0.1500, -0.1050, 0.0200), (0.1500, -0.0300, 0.0560), inner, 0)
    slab('wall', (-0.1500, -0.0300, 0.0200), (0.1500, -0.0260, 0.1460), inner, 0)
    for x in (-0.135, 0.135):
        for y in (-0.185, 0.115):
            lathe('foot', [(0.0130, 0.0070), (0.0150, 0.0050), (0.0150, 0.0010), (0.0130, 0), (0, 0)][::-1], rubber, 22).location = (x, y, 0)
    # 上のおおい。真ん中は、活字の束がのぞくよう、半円にくり抜く
    n = 30
    hood = [(-0.1520, 0.0960), (-0.1520, 0.1520), (0.1520, 0.1520), (0.1520, 0.0960)] + [(math.cos(t) * 0.0980, 0.0930 + math.sin(t) * 0.0470) for t in np.linspace(0.02, math.pi - 0.02, n)]
    one = plate('hood', hood[::-1], 0.0100, black, 0)
    bevel(one, 0.0032, 3)
    one.matrix_world = Matrix.Translation((0, -0.0830, 0)) @ one.matrix_world
    rim = [(math.cos(t) * 0.0975, -0.0935, 0.0930 + math.sin(t) * 0.0465) for t in np.linspace(0.02, math.pi - 0.02, n)]
    pipe('rim', rim, 0.0013, gold, 8)
    bevel(slab('top', (-0.1520, -0.0840, 0.1450), (0.1520, 0.1200, 0.1520), black, 0), 0.003, 3)
    words('SORA STUDIO', 0.0125, (0, -0.0936, 0.1462), gold, deep=0.0003, wide=1.25)
    for x in (-0.128, 0.128):
        rabbit((x, -0.0934, 0.1300), 0.0125, (gold, ink), deep=0.0004)
    # ---- 活字の束：扇のように並ぶ腕 ----
    lean = Matrix.Translation((0, -0.0600, 0.0800)) @ Matrix.Rotation(math.radians(52), 4, 'X')
    for i in range(44):
        a = math.radians(14 + 152 * i / 43)
        turn = lean @ Matrix.Rotation(a, 4, 'Z')
        bar = slab('bar', (0.0300, -0.0006, -0.0020), (0.0820, 0.0006, 0.0020), steel, 0)
        slug = slab('slug', (0.0790, -0.0015, -0.0030), (0.0850, 0.0015, 0.0034), steel, 0)
        for one in (bar, slug):
            one.matrix_world = turn @ one.matrix_world
    seat = lathe('seat', [(0.0220, 0.0010), (0.0220, 0.0045), (0.0330, 0.0045), (0.0350, 0.0010)], steel, 40)
    seat.matrix_world = lean @ seat.matrix_world
    # ---- リボン ----
    for s in (-1, 1):
        x, y, z = s * 0.1080, -0.0420, 0.1520
        spool = lathe('spool', [(0.0300, 0), (0.0310, 0.0020), (0.0310, 0.0105), (0.0290, 0.0125), (0.0120, 0.0132), (0.0110, 0.0118), (0.0065, 0.0118), (0.0065, 0.0165), (0, 0.0170)], black, 44)
        spool.location = (x, y, z)
        ring = lathe('ring', [(0.0248, 0.0128), (0.0252, 0.0132), (0.0262, 0.0132), (0.0266, 0.0126)], gold, 44)
        ring.location = (x, y, z)
        nut = lathe('nut', [(0.0050, 0.0160), (0.0050, 0.0185), (0.0040, 0.0195), (0, 0.0195)], steel, 20)
        nut.location = (x, y, z)
        a, b = Vector((s * 0.0800, -0.0560, 0.1600)), Vector((s * 0.0140, -0.0655, 0.1790))
        for lo, hi, mat in ((0.0, 0.0050, painted('red', (0.30, 0.018, 0.016), 0.8, amount=0)), (0.0050, 0.0100, ink)):
            mesh('ribbon', [tuple(a + Vector((0, 0, lo))), tuple(b + Vector((0, 0, lo))), tuple(b + Vector((0, 0, hi))), tuple(a + Vector((0, 0, hi)))], [(0, 1, 2, 3) if s < 0 else (3, 2, 1, 0)], [mat])
    for s in (-1, 1):
        bevel(slab('guide', (s * 0.0150 - 0.0016, -0.0690, 0.1500), (s * 0.0150 + 0.0016, -0.0650, 0.1940), steel, 0), 0.0006, 2)
    # ---- 紙を送る台 ----
    y, z = -0.0400, 0.1860
    rod('platen', 0.0205, -0.1500, 0.1500, z, rubber, y=y, sides=44)
    for s in (-1, 1):
        axle = rod('axle', 0.0040, min(s * 0.150, s * 0.182), max(s * 0.150, s * 0.182), z, steel, y=y)
        prof = [(0.0060, 0), (0.0150, 0.0008), (0.0165, 0.0030), (0.0165, 0.0190), (0.0150, 0.0215), (0.0070, 0.0225), (0.0060, 0.0215), (0, 0.0215)]
        knob = lathe('knob', prof, rubber, 44)
        for i, v in enumerate(knob.data.vertices):
            if 0.0028 < v.co.z < 0.0195 and (i % 44) % 2:
                v.co.x *= 0.94
                v.co.y *= 0.94
        knob.matrix_world = Matrix.Translation((s * 0.1680, y, z)) @ Matrix.Rotation(s * math.pi / 2, 4, 'Y') @ knob.matrix_world
        cap = lathe('cap', [(0.0058, 0.0215), (0.0052, 0.0232), (0, 0.0238)], steel, 24)
        cap.matrix_world = Matrix.Translation((s * 0.1680, y, z)) @ Matrix.Rotation(s * math.pi / 2, 4, 'Y') @ cap.matrix_world
        end = curve([(-0.0760, 0.1580), (-0.0780, 0.1900), (-0.0640, 0.2130), (-0.0380, 0.2190), (-0.0060, 0.2120), (0.0150, 0.1900), (0.0200, 0.1580)], 5)
        side('end', end, s * 0.1590 + 0.0035, 0.0070, black, 0.0028)
        plate_ = [(v * 0.80 - 0.006, 0.1580 + (w - 0.1580) * 0.82 + 0.004) for v, w in end]
        pipe('line', [(s * 0.1628, v, w) for v, w in plate_], 0.0007, gold, 6)
    for v, w in ((-0.0080, 0.1620), (0.0200, 0.1700)):
        rod('rail', 0.0045, -0.1560, 0.1560, w, steel, y=v)
    bevel(slab('carriage', (-0.1560, -0.0640, 0.1560), (0.1560, 0.0200, 0.1610), black, 0), 0.002, 2)
    # 目盛りの板
    scale = slab('scale', (-0.1500, -0.0668, 0.1590), (0.1500, -0.0655, 0.1690), steel, 0)
    for i in range(61):
        x, tall = -0.1440 + i * 0.0048, 0.0060 if i % 5 == 0 else 0.0032
        slab('tick', (x - 0.00035, -0.0671, 0.1690 - tall), (x + 0.00035, -0.0660, 0.1688), ink, 0)
    # 紙おさえ：棒と、2 つの小さなころ
    rod('bail', 0.0021, -0.1500, 0.1500, 0.2070, steel, y=-0.0700)
    for x in (-0.0520, 0.0520):
        rod('roller', 0.0066, x - 0.0095, x + 0.0095, 0.2070, rubber, y=-0.0700, sides=24, soft=0.0015)
        for s in (-1, 1):
            rod('collar', 0.0050, x + s * 0.0100 - 0.0010, x + s * 0.0100 + 0.0010, 0.2070, gold, y=-0.0700, sides=20, soft=0.0003)
    for s in (-1, 1):
        pipe('arm', curve([(s * 0.1500, -0.0700, 0.2070), (s * 0.1530, -0.0620, 0.2110), (s * 0.1530, -0.0360, 0.2080)], 4), 0.0020, steel, 10)
    # 行を戻す、大きなてこ
    lever = curve([(-0.1640, -0.0280, 0.2080), (-0.1760, -0.0480, 0.2160), (-0.1880, -0.0820, 0.2280), (-0.1930, -0.1140, 0.2360), (-0.1880, -0.1330, 0.2370)], 6)
    m = len(lever)
    pipe('lever', lever, [0.0032 + 0.0018 * (i / (m - 1)) ** 3 for i in range(m)], steel, 14)
    lathe('hub', [(0.0085, 0), (0.0095, 0.0015), (0.0095, 0.0060), (0.0070, 0.0080), (0, 0.0085)], steel, 28).location = (-0.1600, -0.0280, 0.2040)
    # 紙を支える、うしろの板
    rest = plate('rest', [(-0.0950, 0), (0.0950, 0), (0.0900, 0.0850), (0.0780, 0.0950), (-0.0780, 0.0950), (-0.0900, 0.0850)], 0.0016, black, 0.0005)
    rest.matrix_world = Matrix.Translation((0, 0.0060, 0.2000)) @ Matrix.Rotation(math.radians(-17), 4, 'X') @ rest.matrix_world
    # ---- キー ----
    rows = ['ZXCVBNM,.-', 'ASDFGHJKL;', 'QWERTYUIOP', '1234567890']
    for r, letters in enumerate(rows):
        ky, kz = -0.1960 + r * 0.0245, 0.0500 + r * 0.0165
        shift = (-0.0056, 0.0000, 0.0056, 0.0112)[3 - r]
        spots = [(-0.1015 + i * 0.0226 - shift, c) for i, c in enumerate(letters)]
        if r in (0, 1):
            spots += [(-0.1260 - shift * 0.4, ''), (0.1260 - shift * 0.4, '')]
        for x, letter in spots:
            tilt = Matrix.Translation((x, ky, kz)) @ Matrix.Rotation(math.radians(13), 4, 'X')
            ring = lathe('ring', [(0.0072, -0.0012), (0.0084, -0.0008), (0.0088, 0.0006), (0.0084, 0.0018), (0.0076, 0.0021), (0.0071, 0.0014)], steel, 26)
            face = lathe('face', [(0.0074, 0.0012), (0.0040, 0.0010), (0, 0.0009)], cream if letter else rubber, 26)
            under = lathe('under', [(0, -0.0030), (0.0040, -0.0028), (0.0072, -0.0012)], steel, 20)
            parts = [ring, face, under]
            if letter:
                mark = words(letter, 0.0098, (0, 0, 0.0013), ink, (0, 0, 0), deep=0.00012)
                parts.append(mark)
            for one in parts:
                one.matrix_world = tilt @ one.matrix_world
            foot = Vector((x * 0.93, ky + 0.0560, kz - 0.0260))
            top = Vector((x, ky + 0.0010, kz - 0.0030))
            pipe('stem', [tuple(top), tuple(top + Vector((0, 0.0040, -0.0080))), tuple(foot)], 0.0012, steel, 6)
    bevel(slab('space', (-0.0720, -0.2230, 0.0350), (0.0720, -0.2110, 0.0400), rubber, 0), 0.0022, 3)
    for x in (-0.050, 0.050):
        pipe('stem', [(x, -0.2160, 0.0350), (x, -0.2100, 0.0270), (x, -0.1700, 0.0230)], 0.0015, steel, 6)


def candle():
    """真鍮の手燭と、溶けて垂れたろうそく。芯の先が z = 0.226"""
    gold = brass(dirty=0.9)
    wax = Skin('wax', (0.72, 0.60, 0.40), 0.42)
    wax = wax.paint((0.86, 0.76, 0.56), wax.ramp(wax.noise(30, 4), 0.4, 0.7)).grime((0.30, 0.20, 0.10), 0.008, 0.7, 60).done()
    black = dark()
    lathe('dish', [(0, 0), (0.040, 0), (0.052, 0.004), (0.060, 0.013), (0.0625, 0.0135), (0.0615, 0.0110), (0.053, 0.0060), (0.042, 0.0070), (0.022, 0.0090), (0.0130, 0.0140), (0.0095, 0.0220), (0.0135, 0.0290), (0.0100, 0.0360), (0.0125, 0.0430), (0.0215, 0.0480), (0.0225, 0.0500), (0.0205, 0.0510), (0.0150, 0.0500), (0.0145, 0.0420), (0, 0.0420)], gold, 48)
    lathe('cup', [(0.0135, 0.0420), (0.0160, 0.0440), (0.0160, 0.0700), (0.0175, 0.0715), (0.0170, 0.0730), (0.0145, 0.0725), (0.0145, 0.0460)], gold, 40)
    pipe('handle', curve([(0.0560, 0, 0.0120), (0.0740, 0, 0.0180), (0.0860, 0, 0.0360), (0.0780, 0, 0.0530), (0.0600, 0, 0.0520), (0.0540, 0, 0.0380), (0.0600, 0, 0.0230)], 6), 0.0032, gold, 12)
    # ろうそく：上の縁は波打って、片側が低い
    sides, profile = 40, [(0.0128, 0.0500), (0.0126, 0.1000), (0.0124, 0.1500), (0.0125, 0.1900), (0.0128, 0.2100), (0.0112, 0.2125), (0.0070, 0.2080), (0, 0.2070)]
    body = lathe('candle', profile, wax, sides)
    rng = np.random.default_rng(4)
    for v in body.data.vertices:
        a = math.atan2(v.co.y, v.co.x)
        if v.co.z > 0.2:
            v.co.z += 0.0035 * math.sin(a + 0.6) + 0.0014 * math.sin(a * 3 + 1)
        w = 1 + 0.03 * math.sin(a * 5 + v.co.z * 60)
        v.co.x *= w
        v.co.y *= w
    for i in range(13):
        a, top, low = rng.uniform(0, TAU), 0.2090, rng.uniform(0.075, 0.185)
        path = [(math.cos(a + 0.05 * math.sin(k)) * 0.0126, math.sin(a + 0.05 * math.sin(k)) * 0.0126, top + (low - top) * k / 8) for k in range(9)]
        pipe('drip', path, [0.0012 + 0.0013 * (k / 8) ** 2 + 0.0008 * rng.random() for k in range(9)], wax, 8)
    for i in range(7):
        a, r = rng.uniform(0, TAU), rng.uniform(0.020, 0.048)
        lump = lathe('pool', [(0, 0.0030), (0.0040, 0.0026), (0.0066, 0.0006), (0.0070, -0.0010)][::-1], wax, 18)
        lump.matrix_world = Matrix.Translation((math.cos(a) * r, math.sin(a) * r, 0.0085)) @ Matrix.Diagonal((rng.uniform(0.7, 1.4), rng.uniform(0.7, 1.4), 1, 1))
    pipe('wick', [(0, 0, 0.2060), (0.0006, 0, 0.2160), (0.0026, 0, 0.2255)], [0.0011, 0.0011, 0.0008], black, 8)


def lamp():
    """石油ランプ：真鍮の足と油つぼ、ガラスのほや。火は z = 0.236 のあたり"""
    gold, steel, black = brass(dirty=0.95), nickel(), dark()
    lathe('foot', [(0, 0), (0.066, 0), (0.070, 0.004), (0.068, 0.010), (0.050, 0.020), (0.026, 0.032), (0.0145, 0.050), (0.0115, 0.070), (0.0175, 0.082), (0.0125, 0.092), (0.018, 0.102), (0.040, 0.114), (0.053, 0.132), (0.055, 0.150), (0.046, 0.168), (0.029, 0.180), (0.024, 0.184), (0.024, 0.196), (0.0285, 0.199), (0.0285, 0.204), (0.021, 0.207), (0.012, 0.214), (0, 0.214)], gold, 56)
    for z, r in ((0.133, 0.0538), (0.150, 0.0560)):
        lathe('band', [(r - 0.001, z - 0.002), (r + 0.0014, z - 0.001), (r + 0.0014, z + 0.001), (r - 0.001, z + 0.002)], gold, 56)
    rod('stem', 0.0018, 0.020, 0.044, 0.1935, steel, sides=12)
    dial = rod('dial', 0.0080, 0.043, 0.0465, 0.1935, gold, sides=24)
    slab('wick', (-0.0075, -0.0012, 0.2100), (0.0075, 0.0012, 0.2230), black, 0)
    for i in range(6):
        a = TAU * i / 6
        prong = slab('prong', (0.0260, -0.0022, 0.2030), (0.0275, 0.0022, 0.2200), gold, 0)
        prong.matrix_world = Matrix.Rotation(a, 4, 'Z') @ prong.matrix_world
    glass = plain('glass', (0.72, 0.78, 0.74), 0.06, 0.0, clear=0.16)
    glass.use_backface_culling = False
    lathe('chimney', [(0.0245, 0.2045), (0.0260, 0.2140), (0.0350, 0.2360), (0.0385, 0.2560), (0.0360, 0.2780), (0.0270, 0.3050), (0.0215, 0.3350), (0.0200, 0.3800), (0.0210, 0.4080), (0.0225, 0.4110)], glass, 48)


def bottles():
    """酒瓶が 3 本：緑の葡萄酒・茶色の蒸留酒・口に封ろうをした古い瓶"""
    green = Skin('green', (0.012, 0.035, 0.016), 0.07).grime((0.10, 0.085, 0.06), 0.03, 0.4, 20)
    green = green.paint((0.09, 0.08, 0.065), green.ramp(green.noise(16, 6), 0.60, 0.85, 0, 0.35)).dull(0.6, green.ramp(green.noise(16, 6), 0.60, 0.85, 0, 0.7)).done()
    amber = Skin('amber', (0.105, 0.034, 0.008), 0.07)
    amber = amber.paint((0.10, 0.08, 0.06), amber.ramp(amber.noise(16, 6), 0.62, 0.85, 0, 0.35)).dull(0.6, amber.ramp(amber.noise(16, 6), 0.62, 0.85, 0, 0.7)).done()
    paper = Skin('paper', (0.56, 0.47, 0.32), 0.85)
    paper = paper.paint((0.34, 0.25, 0.14), paper.ramp(paper.noise(24, 6), 0.50, 0.80)).worn((0.72, 0.64, 0.48), 0.001, 0.6, 0.9).done()
    red, gold, ink = painted('wax', (0.26, 0.018, 0.016), 0.36, amount=0.1, scale=8), brass(dirty=0.6), dark('ink')

    def label(x, y, radius, low, high, wide, text, size):
        n, half = 24, wide / radius / 2
        verts = [(math.sin(-half + 2 * half * i / n) * r, -math.cos(-half + 2 * half * i / n) * r, z) for z, r in ((low, radius), (high, radius)) for i in range(n + 1)]
        parts = [mesh('label', verts, [(i, i + 1, i + n + 2, i + n + 1) for i in range(n)], [paper], smooth=True)]
        mid = (low + high) / 2
        parts.append(wrapped(words(text, size, (0, -radius - 0.0003, mid - (high - low) * 0.26), ink, deep=0.0001), radius))
        parts += [wrapped(one, radius) for one in rabbit((0, -radius - 0.0002, mid + (high - low) * 0.12), (high - low) * 0.30, (ink, paper), deep=0.0002)]
        for z in (low + 0.004, high - 0.004):
            pipe('rule', [(math.sin(-half * 0.92 + 1.84 * half * i / n) * (radius + 0.0002), -math.cos(-half * 0.92 + 1.84 * half * i / n) * (radius + 0.0002), z) for i in range(n + 1)], 0.0004, ink, 4)
        for one in parts:
            one.matrix_world = Matrix.Translation((x, y, 0)) @ one.matrix_world

    one = lathe('wine', [(0, 0.012), (0.026, 0.004), (0.0360, 0.0), (0.0385, 0.004), (0.0385, 0.185), (0.0360, 0.205), (0.0230, 0.228), (0.0150, 0.248), (0.0140, 0.300), (0.0162, 0.302), (0.0162, 0.312), (0.0135, 0.314), (0, 0.314)], green, 52)
    two = lathe('foil', [(0.0146, 0.258), (0.0150, 0.260), (0.0148, 0.299), (0.0172, 0.301), (0.0172, 0.3135), (0.0150, 0.316), (0, 0.316)], red, 40)
    for made in (one, two):
        made.location = (-0.135, 0.02, 0)
    label(-0.135, 0.02, 0.0389, 0.055, 0.150, 0.082, 'VALDELOBOS', 0.0088)
    one = lathe('spirit', [(0, 0.010), (0.034, 0.003), (0.0440, 0.0), (0.0480, 0.005), (0.0490, 0.020), (0.0490, 0.110), (0.0450, 0.135), (0.0260, 0.160), (0.0170, 0.172), (0.0160, 0.205), (0.0195, 0.207), (0.0195, 0.217), (0.0160, 0.219), (0, 0.219)], amber, 52)
    two = lathe('cork', [(0.0125, 0.218), (0.0125, 0.226), (0.0190, 0.227), (0.0200, 0.230), (0.0200, 0.243), (0.0185, 0.246), (0, 0.246)], ink, 32)
    for made in (one, two):
        made.location = (0, -0.03, 0)
    label(0, -0.03, 0.0494, 0.028, 0.108, 0.094, 'No. 04', 0.0120)
    one = lathe('old', [(0, 0.010), (0.024, 0.003), (0.0320, 0.0), (0.0345, 0.004), (0.0365, 0.120), (0.0400, 0.170), (0.0350, 0.196), (0.0200, 0.218), (0.0145, 0.232), (0.0140, 0.268), (0.0165, 0.270), (0.0165, 0.279), (0, 0.279)], green, 48)
    one.location = (0.120, 0.03, 0)
    seal = lathe('seal', [(0.0150, 0.246), (0.0168, 0.250), (0.0172, 0.268), (0.0188, 0.272), (0.0188, 0.281), (0.0150, 0.286), (0, 0.287)], red, 36)
    rng = np.random.default_rng(2)
    for v in seal.data.vertices:
        if v.co.z < 0.249:
            v.co.z -= 0.012 * max(0, math.sin(math.atan2(v.co.y, v.co.x) * 5 + 1))
    seal.location = (0.120, 0.03, 0)


def strongbox():
    """鉄の帯を巻いた、小さな宝箱。ふたが少し開き、金貨がのぞく"""
    wood, metal, gold = timber('wood', (0.17, 0.085, 0.042), (0.05, 0.024, 0.013), (0.31, 0.19, 0.11), 0.10, 0.10, 4), iron('iron', scale=4), brass(dirty=0.5)
    x, y, tall = 0.21, 0.135, 0.155
    for z in range(4):
        for turn, w, d in ((0, x, y), (90, y, x), (180, x, y), (270, y, x)):
            one = slab('board', (-w, -d, z * tall / 4 + 0.001), (w, -d + 0.014, (z + 1) * tall / 4 - 0.001), wood, 0.002)
            one.matrix_world = Matrix.Rotation(math.radians(turn), 4, 'Z') @ one.matrix_world
    slab('floor', (-x + 0.01, -y + 0.01, 0.002), (x - 0.01, y - 0.01, 0.075), wood, 0)
    rng = np.random.default_rng(8)
    # 金貨の山の、下の地
    swell = lambda px, py: 0.072 + 0.056 * (1 - (px / x) ** 2) * (1 - (py / y) ** 2) + rng.uniform(-0.002, 0.002)
    spots = [(px, py) for py in np.linspace(-y + 0.013, y - 0.013, 12) for px in np.linspace(-x + 0.013, x - 0.013, 18)]
    mesh('mound', [(px, py, swell(px, py)) for px, py in spots], [(j * 18 + i, j * 18 + i + 1, j * 18 + i + 19, j * 18 + i + 18) for j in range(11) for i in range(17)], [gold])
    for i in range(190):
        coin = lathe('coin', [(0, 0.0012), (0.0085, 0.0012), (0.0096, 0.0016), (0.0100, 0.0008), (0.0096, 0), (0, 0)][::-1], gold, 16)
        px, py = rng.uniform(-x + 0.028, x - 0.028), rng.uniform(-y + 0.028, y - 0.028)
        lift = 0.078 + 0.055 * (1 - (px / x) ** 2) * (1 - (py / y) ** 2) + rng.uniform(0, 0.012)
        coin.matrix_world = Matrix.Translation((px, py, lift)) @ Matrix.Rotation(rng.uniform(0, 6), 4, 'Z') @ Matrix.Rotation(rng.normal(0, 0.45), 4, 'X')
    for px in (-0.13, 0.13):
        for lo, hi in (((px - 0.016, -y - 0.003, 0), (px + 0.016, -y + 0.001, tall)), ((px - 0.016, y - 0.001, 0), (px + 0.016, y + 0.003, tall))):
            slab('band', lo, hi, metal, 0.001)
    for sx in (-1, 1):
        for sy in (-1, 1):
            slab('corner', (sx * x - 0.012 * (sx > 0) - 0.003 * (sx < 0), sy * y - 0.020 * (sy > 0) - 0.003 * (sy < 0), 0), (sx * x + 0.012 * (sx < 0) + 0.003 * (sx > 0), sy * y + 0.020 * (sy < 0) + 0.003 * (sy > 0), tall), metal, 0.001)
    before = set(bpy.data.objects)
    parts, n = 9, 9
    for i in range(n):
        a, b = math.pi * i / n, math.pi * (i + 1) / n
        spot = lambda t, r: (math.cos(t) * (y + r), math.sin(t) * (0.085 + r))
        ring = [spot(a + 0.01, 0), spot(b - 0.01, 0), spot(b - 0.01, -0.013), spot(a + 0.01, -0.013)]
        verts = [(s * x, p, q) for s in (-1, 1) for p, q in ring]
        mesh('stave', verts, [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], [wood])
    for s in (-1, 1):
        cap = [(math.cos(t) * (y - 0.002), math.sin(t) * 0.083) for t in np.linspace(0, math.pi, 17)]
        side('cap', cap, s * (x - 0.004) + (0.006 if s > 0 else 0.006), 0.012, wood, 0)
    for px in (-0.13, 0.13, -x + 0.010, x - 0.010):
        line = [(math.cos(t) * (y + 0.003), math.sin(t) * 0.088) for t in np.linspace(0, math.pi, 21)] + [(math.cos(t) * (y - 0.001), math.sin(t) * 0.084) for t in np.linspace(math.pi, 0, 21)]
        side('hoop', line, px + 0.016, 0.032, metal, 0)
    plate('hasp', [(-0.022, -0.030), (0.022, -0.030), (0.026, 0.030), (-0.026, 0.030)], 0.005, metal, 0.0014).location.y = -y - 0.001
    lift = Matrix.Translation((0, y, tall + 0.002)) @ Matrix.Rotation(math.radians(-32), 4, 'X') @ Matrix.Translation((0, -y, 0))
    for one in [one for one in bpy.data.objects if one not in before]:
        one.matrix_world = lift @ one.matrix_world
    lock = plate('lock', [(-0.026, tall - 0.062), (0.026, tall - 0.062), (0.030, tall - 0.006), (-0.030, tall - 0.006)], 0.006, gold, 0.0014)
    lock.location.y = -y - 0.001
    hole = lathe('hole', [(0, 0.0008), (0.0055, 0.0008), (0.0055, -0.001)], dark(), 18)
    hole.matrix_world = Matrix.Translation((0, -y - 0.0070, tall - 0.034)) @ Matrix.Rotation(math.pi / 2, 4, 'X')


FRONT = ((0, 9), (38, 24))
MAKERS = {
    'typewriter': lambda: craft('re-typewriter', typewriter, 2048, FRONT, 34, 0.55, 0.03),
    'candle': lambda: craft('re-candle', candle, 512, FRONT, 40, 0.5, 0.02),
    'lamp': lambda: craft('re-lamp', lamp, 512, FRONT, 40, 0.5, 0.03),
    'bottles': lambda: craft('re-bottles', bottles, 1024, FRONT, 40, 0.4, 0.03),
    'strongbox': lambda: craft('re-strongbox', strongbox, 1024, FRONT, 34, 0.6, 0.04),
}

if __name__ == '__main__':
    for name in arguments() or MAKERS:
        start()
        MAKERS[name]()
