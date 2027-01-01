"""
Portal 2 の世界に置く小物を、はじめから自分で作る：ラジオ・工作機械の腕・ケーキ・配管と換気扇。
長さは m、足もとが原点、正面が -y。兔の印の箱と床のボタンは make_crate.py、手に持つ道具は make_opener.py。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_lab.py -- [名前 …]
できたら: node scripts/pack-models.mjs portal
"""
import math
import random
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).parent))
from kit import arguments, bevel, mesh, slab, start  # noqa: E402
from shapes import lathe  # noqa: E402
from coats import Suite, coat, coated, glow  # noqa: E402
from craft import Skin, bent, craft, painted, pipe, plain, torus  # noqa: E402
from panels import bolt, limb, rolled, turned  # noqa: E402

RANDOM = random.Random(11)
TAU = math.tau


def white(name='white', dirty=0.6):
    return painted(name, (0.70, 0.71, 0.70), 0.34, dirty=dirty, vary=0.03, mottle=0.08)


def black(name='black'):
    return painted(name, (0.030, 0.032, 0.036), 0.42, 0.1, amount=0.45)


def steel(name='steel'):
    return painted(name, (0.27, 0.285, 0.30), 0.36, 0.85, under=(0.5, 0.5, 0.5), amount=0.4)


def shining(name, colour, power=1.0):
    # 地の色を暗くしておく。明るいままだと、光を足したときに白っぽく抜けて、色が残らない
    return Skin(name, tuple(c * 0.25 for c in colour), 0.4).done(glow=(colour, 1.0), power=power)


def place(obj, at=(0, 0, 0), turn=(0, 0, 0), size=1.0):
    """置きなおす。turn は x・y・z の軸まわり（度）"""
    x, y, z = (math.radians(v) for v in turn)
    obj.matrix_world = Matrix.Translation(at) @ Matrix.Rotation(z, 4, 'Z') @ Matrix.Rotation(y, 4, 'Y') @ Matrix.Rotation(x, 4, 'X') @ Matrix.Scale(size, 4) @ obj.matrix_world
    return obj


def plate(name, outline, deep, mat, round_=0.004):
    """平らな輪郭（x・z）を、手前（-y）へ deep だけ厚くした板"""
    n = len(outline)
    verts = [(x, 0, z) for x, z in outline] + [(x, -deep, z) for x, z in outline]
    faces = [tuple(range(n)), tuple(reversed(range(n, 2 * n)))] + [(i, n + i, n + (i + 1) % n, (i + 1) % n) for i in range(n)]
    made = mesh(name, verts, faces, [mat])
    # 輪郭の向きによらず、面を外へ向ける
    made.data.update()
    if sum(x0 * z1 - x1 * z0 for (x0, z0), (x1, z1) in zip(outline, outline[1:] + outline[:1])) < 0:
        made.data.flip_normals()
    if round_:
        bevel(made, round_, 2)
    return made


def oval(rx, rz, at=(0, 0), turn=0.0, power=2.0, parts=40):
    a = math.radians(turn)
    spots = []
    for i in range(parts):
        c, s = math.cos(i / parts * TAU), math.sin(i / parts * TAU)
        x, z = math.copysign(abs(c) ** (2 / power), c) * rx, math.copysign(abs(s) ** (2 / power), s) * rz
        spots.append((at[0] + x * math.cos(a) - z * math.sin(a), at[1] + x * math.sin(a) + z * math.cos(a)))
    return spots


def across(name, radius, x0, x1, at, mat, sides=36, soft=0.006):
    """横（x）に寝かせた円柱。at は（y, z）"""
    made = lathe(name, [(0, x0), (radius - soft, x0), (radius, x0 + soft), (radius, x1 - soft), (radius - soft, x1), (0, x1)], mat, sides)
    made.matrix_world = Matrix.Translation((0, *at)) @ Matrix.Rotation(math.pi / 2, 4, 'Y') @ made.matrix_world
    return made


def halves(lo, hi, seam, soft, mat):
    """真ん中（y = 0）で 2 つに割れた箱。割れ目のふちは、細く丸める"""
    for s in (-1, 1):
        half = slab('case', lo, hi, mat, 0)
        bevel(half, soft, 5)
        block = slab('block', *((lo[0] - 1, -1, -1), (hi[0] + 1, seam, 2)) if s > 0 else ((lo[0] - 1, -seam, -1), (hi[0] + 1, 1, 2)), mat, 0)
        trim = half.modifiers.new('cut', 'BOOLEAN')
        trim.operation, trim.object, trim.solver, block.hide_render = 'DIFFERENCE', block, 'EXACT', True
        lip = half.modifiers.new('lip', 'BEVEL')
        lip.width, lip.segments, lip.limit_method, lip.angle_limit = 0.0025, 2, 'ANGLE', math.radians(60)


def radio():
    """持ち運べる小さなラジオ：前と後ろに割れる殻・丸いスピーカー・目盛りの窓・取っ手。2 本のアンテナは、兔の耳になる"""
    suite = Suite(0.0052, wear=0.6, dust=0.3)
    pale, dark, metal, amber = suite.white('case'), suite.black(), suite.steel(), suite.dyed('amber', (0.80, 0.27, 0.04))
    ink, front = suite.print_('ink', (0.050, 0.055, 0.070)), (0, -1, 0)
    halves((-0.200, -0.075, 0.014), (0.200, 0.075, 0.235), 0.0022, 0.034, pale)
    slab('seam', (-0.193, -0.010, 0.021), (0.193, 0.010, 0.228), dark, 0.026)
    # 丸いスピーカー：輪・くぼんだ網・真ん中の兔の印
    at = (-0.088, -0.0745, 0.1235)
    turned('ring', rolled(0.0830, -0.004, 0.0075, 0.0028, 3, 0.0705), metal, at, sides=56)
    turned('net', [(0.0710, 0.0052), (0.0690, 0.0008), (0, 0.0040)], dark, at, sides=48)
    # 網の輪は、太く少なくする（細かいと、遠くで見たときに、ちらついて見える）
    for r in (0.0375, 0.0555):
        turned('wave', rolled(r + 0.0042, 0.0002, 0.0056, 0.0014, 2, r - 0.0042), pale, at, sides=48)
    turned('dome', [(0.0245, 0.0010), (0.0245, 0.0050), (0.0225, 0.0068), (0, 0.0084)], pale, at, sides=36)
    for outline in (oval(0.0125, 0.0098, (0, -0.0035)), oval(0.0036, 0.0105, (0.0070, 0.0118), -16), oval(0.0036, 0.0096, (-0.0134, 0.0040), -28)):
        place(plate('hare', outline, 0.0022, ink, 0.0005), (at[0], at[1] - 0.0070, at[2] - 0.0010))
    for i in range(8):
        a = (i + 0.5) / 8 * TAU
        bolt((at[0] + math.cos(a) * 0.0768, at[1] - 0.0075, at[2] + math.sin(a) * 0.0768), front, 0.0026, dark, metal, 0.0009, a, 10)
    # 目盛りの窓：枠・光る板・目盛り・針
    slab('frame', (0.030, -0.0805, 0.138), (0.182, -0.060, 0.204), metal, 0.006)
    slab('window', (0.036, -0.0818, 0.144), (0.176, -0.060, 0.198), coat('Scale', glow, colour=(0.95, 0.58, 0.20)), 0.004)
    for i in range(13):
        tall = 0.018 if i % 4 == 0 else 0.010
        slab('tick', (0.0448 + i * 0.0100, -0.0826, 0.190 - tall), (0.0460 + i * 0.0100, -0.0812, 0.190), ink, 0)
    slab('needle', (0.0955, -0.0838, 0.147), (0.0985, -0.0812, 0.195), suite.print_('red', (0.62, 0.02, 0.015)), 0.0006)
    # つまみ：ぎざぎざのふちと、指す線
    for x, size, mat in ((0.066, 0.0215, dark), (0.146, 0.0265, amber)):
        spot = (x, -0.0745, 0.0880)
        turned('seat', rolled(size * 1.18, -0.002, 0.0030, 0.0010), metal, spot, sides=36)
        turned('knob', [(size, 0.002), (size, 0.0150), (size * 0.90, 0.0185), (size * 0.55, 0.0190), (size * 0.48, 0.0172), (0, 0.0172)], mat, spot, sides=36)
        for i in range(18):
            a = i / 18 * TAU
            place(slab('rib', (-0.0011, -0.0160, size * 0.97), (0.0011, -0.0035, size * 1.055), mat, 0.0005), spot, (0, math.degrees(a), 0))
        place(slab('line', (-0.0012, -0.0197, size * 0.50), (0.0012, -0.0180, size * 0.88), pale, 0.0004), spot, (0, 28 if x > 0.1 else -36, 0))
    for i in range(3):
        slab('key', (0.052 + i * 0.038, -0.0805, 0.036), (0.082 + i * 0.038, -0.060, 0.050), (amber, pale, pale)[i], 0.0035)
    # 取っ手：両端の軸に留めた、握る所の太い棒
    for x in (-0.150, 0.150):
        turned('hinge', rolled(0.0130, -0.0100, 0.0100, 0.0020), metal, (x, 0, 0.236), (1, 0, 0), 28)
        limb('arm', [(x, 0, 0.236), (x * 0.97, 0, 0.268), (x * 0.86, 0, 0.292)], [(0.018, 0.012), (0.016, 0.011), (0.017, 0.012)], dark, (0, 1, 0), 0.4)
    limb('handle', [(-0.129, 0, 0.292), (-0.105, 0, 0.297), (0, 0, 0.299), (0.105, 0, 0.297), (0.129, 0, 0.292)], [(0.020, 0.015), (0.024, 0.018), (0.024, 0.018), (0.024, 0.018), (0.020, 0.015)], dark, (0, 1, 0), 0.45, 4)
    # 兔の耳になるアンテナ：うしろの軸から V に開き、片方は途中で少し折れる
    turned('swivel', rolled(0.0165, 0, 0.0140, 0.0030), dark, (0, 0.050, 0.232), (0, 0, 1), 28)
    for s, turn, fold in ((-1, 17, 0), (1, 21, 34)):
        a = math.radians(turn)
        root = Vector((s * 0.010, 0.050, 0.244))
        way = Vector((s * math.sin(a), 0, math.cos(a)))
        knee = root + way * 0.150
        b = math.radians(turn + fold)
        tip = knee + Vector((s * math.sin(b), 0, math.cos(b))) * 0.105
        pipe('aerial', [root - way * 0.008, root + way * 0.020], 0.0062, metal, 14)
        pipe('aerial', [root + way * 0.016, root + way * 0.092], 0.0044, metal, 12)
        pipe('aerial', [root + way * 0.088, knee], 0.0033, metal, 12)
        turned('joint', rolled(0.0052, -0.0050, 0.0050, 0.0012), metal, knee, (0, 1, 0), 16)
        pipe('aerial', [knee, tip], 0.0026, metal, 10)
        turned('tip', [(0.0065 * math.sin(k / 8 * math.pi), 0.0065 - 0.0065 * math.cos(k / 8 * math.pi)) for k in range(9)], amber, tip, (tip - knee), 16)
    for x in (-0.150, 0.150):
        for y in (-0.046, 0.046):
            turned('foot', rolled(0.0150, 0, 0.018, 0.0025), dark, (x, y, 0), (0, 0, 1), 20)
        for z in (0.045, 0.205):
            bolt((x * 1.10, 0.0752, z), (0, 1, 0), 0.0042, metal, dark, 0.0012, x + z, 10)
    for i in range(6):
        slab('vent', (-0.070, 0.066, 0.080 + i * 0.016), (0.070, 0.0762, 0.087 + i * 0.016), dark, 0.003)


def manipulator():
    """床に据えた工作機械の腕：回る台・2 本の腕・3 本指のつかみ"""
    pale, dark, metal, amber = white('cover', 1.0), black(), steel(), painted('amber', (0.75, 0.25, 0.03), 0.45)
    lathe('foot', [(0, 0), (0.62, 0), (0.64, 0.04), (0.62, 0.10), (0.46, 0.14), (0.44, 0.30), (0, 0.30)], dark, 48)
    lathe('table', [(0, 0.30), (0.40, 0.30), (0.42, 0.34), (0.40, 0.52), (0.30, 0.58), (0, 0.58)], pale, 48)
    for i in range(8):
        a = (i + 0.5) / 8 * TAU
        lathe('bolt', [(0, 0), (0.026, 0), (0.026, 0.06), (0, 0.06)], metal, 6, (math.cos(a) * 0.54, math.sin(a) * 0.54, 0.10))
    shoulder, elbow, wrist = Vector((0, 0.10, 0.92)), Vector((0, 0.62, 2.12)), Vector((0, -0.62, 2.62))
    for x in (-0.24, 0.24):
        slab('cheek', (x - 0.05, -0.12, 0.50), (x + 0.05, 0.32, 1.10), pale, 0.03)
    across('hub', 0.20, -0.34, 0.34, shoulder.yz, dark)
    across('ring', 0.215, -0.16, 0.16, shoulder.yz, amber)
    across('hub', 0.16, -0.26, 0.26, elbow.yz, dark)
    across('ring', 0.175, -0.12, 0.12, elbow.yz, amber)
    across('hub', 0.105, -0.16, 0.16, wrist.yz, dark)

    def bar(name, a, b, wide, high, taper, mat, round_=0.03):
        way = b - a
        one = mesh(name, [(sx * wide * k, sz * high * k, t * way.length) for t, k in ((0, 1), (1, taper)) for sx, sz in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(3, 2, 1, 0), (4, 5, 6, 7)] + [(i, (i + 1) % 4, 4 + (i + 1) % 4, 4 + i) for i in range(4)], [mat])
        bevel(one, round_, 3)
        one.matrix_world = Matrix.Translation(a) @ way.to_track_quat('Z', 'Y').to_matrix().to_4x4()
        return one

    bar('lower', shoulder, elbow, 0.105, 0.135, 0.8, pale)
    bar('upper', elbow, wrist, 0.095, 0.120, 0.62, pale)
    for x in (-0.15, 0.15):
        pipe('ram', [(x, 0.36, 0.86), tuple(shoulder.lerp(elbow, 0.62) + Vector((x, 0.16, -0.03)))], 0.034, dark, 14)
        pipe('rod', [tuple(shoulder.lerp(elbow, 0.56) + Vector((x, 0.17, -0.05))), tuple(elbow + Vector((x, 0.10, -0.02)))], 0.017, metal, 12)
    for x in (-0.05, 0.05):
        a, b = shoulder + Vector((x, -0.18, 0.12)), elbow + Vector((x, -0.12, 0.26))
        pipe('hose', bent(tuple(a), tuple(b), 8, 0.05, 3, -0.18), 0.019, dark, 10)
    # 手首から下へ、3 本の指
    end = wrist + Vector((0, -0.10, -0.24))
    bar('hand', wrist, end, 0.075, 0.075, 0.95, dark, 0.02)
    down = (end - wrist).normalized()
    side = down.cross(Vector((1, 0, 0))).normalized()
    lathe('palm', [(0, 0), (0.12, 0), (0.135, 0.03), (0.12, 0.08), (0, 0.08)], amber, 32).matrix_world = Matrix.Translation(end) @ down.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    for i in range(3):
        a = i / 3 * TAU + 0.4
        out = Vector((1, 0, 0)) * math.cos(a) + side * math.sin(a)
        path = [end + down * 0.06 + out * 0.09, end + down * 0.17 + out * 0.19, end + down * 0.31 + out * 0.17, end + down * 0.41 + out * 0.07]
        pipe('finger', [tuple(p) for p in path], [0.032, 0.030, 0.024, 0.012], metal, 10)


def sweets():
    """ケーキの質感：スポンジ・上がけのチョコレート・クリーム・さくらんぼ"""
    sponge = Skin('sponge', (0.075, 0.030, 0.016), 0.9)
    sponge.paint((0.030, 0.012, 0.007), sponge.ramp(sponge.noise(160, 4), 0.45, 0.62)).raise_(sponge.noise(190, 4), 0.0016)
    cream = Skin('cream', (0.86, 0.80, 0.70), 0.5)
    return sponge.done(), Skin('gloss', (0.040, 0.015, 0.009), 0.22).done(), cream.raise_(cream.noise(60, 3), 0.0008).done(), Skin('cherry', (0.50, 0.010, 0.014), 0.12).done()


def topping(x, y, sponge, cream, cherry):
    """しぼったクリームと、さくらんぼ 1 つ"""
    swirl = [(x + math.cos(t * 2.6 * TAU) * 0.0145 * (1 - t), y + math.sin(t * 2.6 * TAU) * 0.0145 * (1 - t), 0.088 + 0.019 * t) for t in (k / 26 for k in range(27))]
    pipe('dollop', swirl, [0.0080 * (1 - 0.72 * k / 26) for k in range(27)], cream, 8)
    lathe('cherry', [(0.0125 * math.sin(k / 10 * math.pi) * (1 - 0.10 * (k > 7)), 0.0125 - 0.0125 * math.cos(k / 10 * math.pi)) for k in range(11)], cherry, 20, (x, y, 0.103))
    lean = RANDOM.uniform(-0.01, 0.01)
    pipe('stalk', [(x, y, 0.126), (x + lean * 0.5, y + 0.003, 0.139), (x + lean, y + 0.010, 0.150)], 0.0010, sponge, 6)


def curl(at, turn, size, sponge):
    """削ったチョコレート"""
    place(slab('curl', (-0.006, -0.0014, 0), (0.006, 0.0014, 0.0014), sponge, 0), at, turn, size)


LAYERS = ((0.005, 0.022, 0.118, 0), (0.027, 0.007, 0.120, 2), (0.034, 0.020, 0.118, 0), (0.054, 0.007, 0.120, 2), (0.061, 0.018, 0.118, 0))


def cakeslice():
    """約束のケーキの、8 つに切った 1 つ。真ん中を原点にして、+x へ向ける（8 つ並べると、まるごとになる）"""
    skins = sweets()
    sponge, gloss, cream, cherry = skins
    half, parts = TAU / 16 - 0.006, 30

    def wedge(name, outline, mat):
        """outline(u) は、向き u（0〜1）での断面（輪になった、半径と高さの列）"""
        rows = [outline(k / parts) for k in range(parts + 1)]
        n = len(rows[0])
        verts = [(r * math.cos(-half + 2 * half * k / parts), r * math.sin(-half + 2 * half * k / parts), z) for k, row in enumerate(rows) for r, z in row]
        faces = [(k * n + i, (k + 1) * n + i, (k + 1) * n + (i + 1) % n, k * n + (i + 1) % n) for k in range(parts) for i in range(n)]
        mesh(name, verts, [*faces, tuple(range(n)), tuple(reversed(range(parts * n, parts * n + n)))], [mat])

    for z, thick, r, mat in LAYERS:
        wedge('layer', lambda u: [(0.001, z), (r - 0.002, z), (r, z + 0.002), (r, z + thick - 0.002), (r - 0.002, z + thick), (0.001, z + thick)], skins[mat])

    def icing(u):
        drop = 0.010 + 0.019 * max(0, math.sin(u * TAU * 2 - 1.1)) ** 1.4 * (0.62 if u < 0.5 else 1.0)
        return [(0.001, 0.0790), (0.1185, 0.0790), (0.1185, 0.079 - drop * 1.05), (0.1235, 0.080 - drop * 0.8), (0.1225, 0.077), (0.116, 0.0825), (0.100, 0.0835), (0.001, 0.0835)]
    wedge('icing', icing, gloss)
    topping(0.088, 0, sponge, cream, cherry)
    for _ in range(10):
        a, r = RANDOM.uniform(-0.26, 0.26), RANDOM.uniform(0.024, 0.062)
        curl((math.cos(a) * r, math.sin(a) * r, 0.0845 + RANDOM.random() * 0.003), (RANDOM.uniform(-30, 30), RANDOM.uniform(-25, 25), RANDOM.random() * 360), RANDOM.uniform(0.6, 1.0), sponge)


def cake():
    """約束のケーキ：チョコレートとクリームの層に、さくらんぼと、1 本のろうそく"""
    skins = sweets()
    sponge, gloss, cream, cherry = skins
    dish = Skin('dish', (0.74, 0.75, 0.75), 0.2).done()
    lathe('dish', [(0, 0), (0.090, 0), (0.150, 0.007), (0.153, 0.010), (0.148, 0.011), (0.090, 0.005), (0, 0.005)], dish, 64)
    for z, thick, r, mat in LAYERS:
        lathe('layer', [(0, z), (r - 0.002, z), (r, z + 0.002), (r, z + thick - 0.002), (r - 0.002, z + thick), (0, z + thick)], skins[mat], 72)
    # 上から垂れるチョコレート
    n = 144
    drop = [0.010 + 0.019 * max(0, math.sin(i / n * TAU * 11 + math.sin(i / n * TAU * 3) * 1.4)) ** 1.4 * (0.6 + 0.4 * math.sin(i / n * TAU * 4 + 1)) for i in range(n)]
    rows = [(0.0, lambda i: 0.0835), (0.100, lambda i: 0.0835), (0.116, lambda i: 0.0825), (0.1225, lambda i: 0.077), (0.1235, lambda i: 0.080 - drop[i] * 0.8), (0.1185, lambda i: 0.079 - drop[i] * 1.05)]
    verts = [(r * math.cos(i / n * TAU), r * math.sin(i / n * TAU), z(i)) for r, z in rows for i in range(n)]
    mesh('icing', verts, [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(len(rows) - 1) for i in range(n)], [gloss], smooth=True)
    for i in range(8):
        a = i / 8 * TAU
        topping(math.cos(a) * 0.088, math.sin(a) * 0.088, sponge, cream, cherry)
    for _ in range(70):
        a, r = RANDOM.random() * TAU, RANDOM.random() ** 0.5 * 0.062
        curl((math.cos(a) * r, math.sin(a) * r, 0.0845 + RANDOM.random() * 0.004), (RANDOM.uniform(-30, 30), RANDOM.uniform(-25, 25), RANDOM.random() * 360), RANDOM.uniform(0.7, 1.4), sponge)
    lathe('candle', [(0, 0.082), (0.0042, 0.082), (0.0042, 0.140), (0.003, 0.142), (0, 0.142)], cream, 16)
    lathe('CandleFlame', [(0, 0.144), (0.0036, 0.150), (0.0042, 0.155), (0.0026, 0.163), (0, 0.172)], plain('CandleFlame', (1.0, 0.55, 0.15), 0.5, glow=(1.0, 0.55, 0.15)), 14)


def ducts():
    """壁の裏の配管：太さの違う 3 本の管と、四角い枠の換気扇。x の向きに 2.4 m"""
    tin, dark, pale = painted('tin', (0.40, 0.42, 0.43), 0.42, 0.75, under=(0.55, 0.55, 0.55), dirty=1.0, vary=0.08), black(), white('paint', 1.0)
    for r, y, z, mat in ((0.17, 0.0, 0.0, tin), (0.075, -0.05, 0.31, pale), (0.055, 0.04, -0.27, tin)):
        pipe('run', [(-0.3, y, z), (2.1, y, z)], r, mat, 28)
        for x in (0.05, 0.95, 1.85):
            for d in (-0.022, 0.022):
                pipe('flange', [(x + d - 0.012, y, z), (x + d + 0.012, y, z)], r * 1.22, dark if mat is pale else tin, 28)
    for x in (0.5, 1.45):
        slab('strap', (x - 0.025, 0.12, -0.42), (x + 0.025, 0.17, 0.46), dark, 0.008)
        for y, z, r in ((0.0, 0.0, 0.17), (-0.05, 0.31, 0.075)):
            torus('band', (x, y, z), (1, 0, 0), r * 1.04, 0.014, dark, 6, 28)
    # 換気扇：枠・輪・羽根・金網
    cx, cz, front = 0.95, 0.78, -0.13
    for x0, x1, z0, z1 in ((-0.31, 0.31, 0.235, 0.31), (-0.31, 0.31, -0.31, -0.235), (-0.31, -0.235, -0.24, 0.24), (0.235, 0.31, -0.24, 0.24)):
        slab('frame', (cx + x0, front, cz + z0), (cx + x1, 0.13, cz + z1), tin, 0.010)
    slab('back', (cx - 0.25, 0.10, cz - 0.25), (cx + 0.25, 0.12, cz + 0.25), dark, 0)
    torus('mouth', (cx, front + 0.02, cz), (0, 1, 0), 0.245, 0.020, tin, 10, 40)
    lathe('hub', [(0, -0.05), (0.055, -0.05), (0.055, 0.02), (0.045, 0.045), (0, 0.05)], pale, 24).matrix_world = Matrix.Translation((cx, 0.0, cz)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    for i in range(5):
        verts, a = [], i / 5 * TAU
        for r, wide, tilt in ((0.04, 0.05, 0.7), (0.13, 0.085, 0.55), (0.225, 0.095, 0.38)):
            for s in (-1, 1):
                verts.append((r, s * wide * math.sin(tilt) * 0.8, s * wide * math.cos(tilt)))
        blade = mesh('blade', verts, [(0, 1, 3, 2), (2, 3, 5, 4)], [pale])
        solid = blade.modifiers.new('thick', 'SOLIDIFY')
        solid.thickness = 0.006
        blade.matrix_world = Matrix.Translation((cx, 0.01, cz)) @ Matrix.Rotation(a, 4, 'Y')
    for r in (0.07, 0.13, 0.19):
        torus('guard', (cx, front + 0.005, cz), (0, 1, 0), r, 0.0035, dark, 5, 32)
    for i in range(4):
        a = i / 4 * math.pi
        x, z = math.cos(a) * 0.245, math.sin(a) * 0.245
        pipe('wire', [(cx - x, front + 0.005, cz - z), (cx + x, front + 0.005, cz + z)], 0.0035, dark, 5)


# 名前ごとの：作り方・絵の大きさ・撮る向き・（塗り重ねる物は）欠ける角の幅（m）
MAKERS = {
    'radio': (radio, 1024, ((28, 18), (205, 24)), 0.0045),
    'manipulator': (manipulator, 1024, ((40, 12), (220, 16))), 'cake': (cake, 1024, ((20, 28), (20, 60))), 'cakeslice': (cakeslice, 512, ((60, 24), (240, 24))), 'ducts': (ducts, 1024, ((25, 14), (335, 20))),
}
if __name__ == '__main__':
    for name in arguments() or MAKERS:
        start()
        make, size, views, *near = MAKERS[name]
        coated(name, make, size, *near, views) if near else craft(name, make, size, views)
