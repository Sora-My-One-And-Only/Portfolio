"""
Portal 2 の世界の彩蛋：壁のパネルの裏にある、だれかの隠れ家（床・寝床・缶詰・ろうそく・絵の具）と、その入り口をふさぐ、開き戸の裏側。
長さは m。den は、入り口の床の真ん中が原点で、奥が +y。flap は、蝶番の床が原点で、+x へ広がり、表が -y。
壁の絵は、scripts/make-portal-mural.py が作り、サイトの側で貼る。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_den.py -- den flap
できたら: node scripts/pack-models.mjs portal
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
from cloth import capsule, drape, points, thin, union  # noqa: E402
from craft import Skin, craft, iron, painted, pipe, timber, torus  # noqa: E402
from make_lab import black, plate, shining, steel  # noqa: E402

RANDOM = random.Random(5)
TAU = math.tau


def fabric(name, colour, other, stripes=0.0):
    """使い古した布。織り目・しみ・色あせ"""
    s = Skin(name, colour, 0.95)
    if stripes:
        place = s.add('ShaderNodeSeparateXYZ', {0: s.add('ShaderNodeNewGeometry', out='Position')}, out=0)
        s.paint(other, s.ramp(s.math('SINE', s.math('MULTIPLY', place, stripes)), 0.45, 0.75))
    s.paint(tuple(c * 0.45 for c in colour), s.math('MULTIPLY', s.ramp(s.noise(5, 7, 0.4), 0.48, 0.70), 0.75)).paint(tuple(min(1, c * 1.5 + 0.03) for c in colour), s.math('MULTIPLY', s.ramp(s.noise(11, 6), 0.55, 0.75), 0.4))
    s.raise_(s.noise((420, 420, 60), 2), 0.0009).raise_(s.noise(24, 4), 0.003)
    return s.grime((0.05, 0.04, 0.03), 0.05, 0.8, 9).tint(0.08).done()


def round_(name, r, tall, mat, at, soft=0.006, sides=32, turn=None):
    one = lathe(name, [(0, 0), (r - soft, 0), (r, soft), (r, tall - soft), (r - soft, tall), (0, tall)], mat, sides)
    one.matrix_world = Matrix.Translation(at) @ (turn or Matrix.Identity(4))
    return one


def tin(at, label, metal, carrot, leaf, turn=0.0, lie=None):
    """にんじんの缶詰"""
    r, tall = 0.043, 0.118
    ribs = [(0, 0), (r - 0.003, 0), (r, 0.003), (r, 0.008), (r - 0.003, 0.011)] + [(r - 0.003 + 0.0012 * (k % 2), 0.012 + 0.094 * k / 24) for k in range(25)] + [(r, tall - 0.010), (r, tall - 0.004), (r - 0.003, tall), (r - 0.005, tall - 0.004), (0, tall - 0.004)]
    parts = [lathe('tin', ribs, metal, 32), lathe('label', [(r - 0.001, 0.020), (r - 0.001, 0.098)], label, 32)]
    # 札の絵：にんじん 1 本
    def bend(x, z):
        a = -math.pi / 2 + x / r
        return Vector((math.cos(a) * (r + 0.0006), math.sin(a) * (r + 0.0006), z))
    root = [(-0.013, 0.072), (0.0, 0.076), (0.013, 0.072), (0.011, 0.056), (0.004, 0.034), (0.0, 0.028), (-0.004, 0.034), (-0.011, 0.056)]
    verts = [bend(0, 0.056)] + [bend(x, z) for x, z in root]
    parts.append(mesh('carrot', [tuple(v) for v in verts], [(0, 1 + (i + 1) % 8, 1 + i) for i in range(8)], [carrot]))
    for s in (-1, 0, 1):
        parts.append(mesh('leaf', [tuple(bend(x, z)) for x, z in ((s * 0.003 - 0.002, 0.075), (s * 0.003 + 0.002, 0.075), (s * 0.010, 0.092))], [(0, 1, 2)], [leaf]))
    move = Matrix.Translation(at) @ (lie or Matrix.Identity(4)) @ Matrix.Rotation(math.radians(turn), 4, 'Z')
    for one in parts:
        one.matrix_world = move @ one.matrix_world
    return parts


def candle(at, r, tall, wax, wick):
    """溶けて垂れた、ろうそく。火は、サイトの側で灯す"""
    n, rows = 26, []
    lumps = [RANDOM.uniform(0, 1) for _ in range(n)]
    lumps = [(lumps[i - 1] + 2 * lumps[i] + lumps[(i + 1) % n]) / 4 for i in range(n)]
    for z, k, out in ((0.0, 1.55, 0.5), (0.006, 1.42, 0.5), (0.016, 1.10, 0.35), (tall * 0.55, 1.0, 0.22), (tall * 0.92, 1.0, 0.16), (tall, 0.86, 0.05), (tall - 0.006, 0.60, 0), (tall - 0.009, 0.0, 0)):
        rows.append([(at[0] + math.cos(i / n * TAU) * r * (k + out * (lumps[i] - 0.5) * 2), at[1] + math.sin(i / n * TAU) * r * (k + out * (lumps[i] - 0.5) * 2), at[2] + z) for i in range(n)])
    mesh('candle', [v for row in rows for v in row], [(j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i) for j in range(len(rows) - 1) for i in range(n)], [wax], smooth=True)
    pipe('wick', [(at[0], at[1], at[2] + tall - 0.010), (at[0] + 0.002, at[1], at[2] + tall + 0.012)], 0.0022, wick, 6)


def pot(at, hue, metal, tilt=0.0):
    """絵の具の缶。縁から垂れている"""
    r, tall = 0.075, 0.135
    turn = Matrix.Translation(at) @ Matrix.Rotation(tilt, 4, 'Z')
    parts = [lathe('pot', [(0, 0), (r - 0.003, 0), (r, 0.003), (r, tall - 0.004), (r + 0.004, tall), (r - 0.004, tall), (r - 0.006, tall - 0.022), (0, tall - 0.022)], metal, 36)]
    parts.append(lathe('paint', [(r - 0.005, tall - 0.020), (0, tall - 0.020)], hue, 36))
    for k in range(5):
        a, long = RANDOM.uniform(0, TAU), RANDOM.uniform(0.025, 0.095)
        c, s = math.cos(a), math.sin(a)
        parts.append(pipe('drip', [((r - 0.002) * c, (r - 0.002) * s, tall + 0.002), ((r + 0.005) * c, (r + 0.005) * s, tall - 0.003), ((r + 0.0015) * c, (r + 0.0015) * s, tall - 0.4 * long), ((r + 0.0015) * c, (r + 0.0015) * s, tall - long)], [0.006, 0.0075, 0.0055, 0.0075], hue, 8))
    for one in parts:
        one.matrix_world = turn @ one.matrix_world


def den():
    """隠れ家の中"""
    board, box = timber('board', (0.24, 0.155, 0.095), grey=0.5), timber('box', (0.34, 0.215, 0.12), grey=0.3)
    metal, rust, dark = steel(), iron('rust', (0.10, 0.085, 0.075), much=1.0), black()
    wax, wick = painted('wax', (0.80, 0.70, 0.50), 0.42, amount=0.0, dirty=0.4, mottle=0.05), painted('wick', (0.02, 0.015, 0.012), 0.9, amount=0)
    hue = lambda name, c: painted(name, c, 0.35, amount=0.0, dirty=0.15, mottle=0.05)
    orange, blue, cream = hue('orange', (0.86, 0.22, 0.02)), hue('blue', (0.03, 0.24, 0.66)), hue('cream', (0.80, 0.76, 0.66))
    label, leaf = hue('label', (0.72, 0.63, 0.42)), hue('leaf', (0.09, 0.25, 0.05))
    # 床板
    y = 0.0
    while y < 1.30:
        deep = RANDOM.uniform(0.11, 0.17)
        cut = RANDOM.uniform(-0.6, 0.6)
        for a, b in ((-1.2, cut), (cut, 1.2)):
            one = slab('plank', (a + 0.004, y + 0.004, 0.0), (b - 0.004, min(1.34, y + deep - 0.004), 0.030 + RANDOM.uniform(-0.006, 0.006)), board, 0)
            bevel(one, 0.005, 2)
        y += deep
    # 寝床
    ticking = fabric('ticking', (0.52, 0.48, 0.40), (0.16, 0.20, 0.30), 58.0)
    bed = slab('bed', (-0.18, 0.60, 0.030), (1.14, 1.27, 0.175), ticking, 0)
    bevel(bed, 0.055, 5)
    pillow = union([capsule((0.80, 0.98, 0.235), (0.98, 0.98, 0.235), 0.135, 0.135, (1, 0.46)), capsule((0.80, 0.86, 0.232), (0.98, 0.86, 0.232), 0.115, 0.115, (1, 0.46)), capsule((0.80, 1.10, 0.232), (0.98, 1.10, 0.232), 0.115, 0.115, (1, 0.46))], 0.018, 3)
    thin(pillow, 900)
    pillow.data.materials.clear()
    pillow.data.materials.append(fabric('pillow', (0.62, 0.58, 0.50), (0, 0, 0)))
    # 毛布は、落として、しわを作る
    bpy.ops.mesh.primitive_grid_add(x_subdivisions=88, y_subdivisions=74, size=1, location=(0.22, 0.86, 0.46))
    cloth = bpy.context.object
    cloth.scale, cloth.rotation_euler = (0.98, 0.86, 1), (0.10, 0.06, 0.32)
    bpy.ops.object.transform_apply(scale=True, rotation=True, location=True)
    at = points(cloth)
    rng = np.random.default_rng(2)
    at[:, 2] += 0.045 * np.sin(at[:, 0] * 17 + 2 * np.sin(at[:, 1] * 9)) + 0.03 * np.sin(at[:, 1] * 21 + at[:, 0] * 6) + rng.uniform(-0.002, 0.002, len(at))
    cloth.data.vertices.foreach_set('co', at.ravel())
    blanket = drape(cloth, [bed], frames=46, loose=0.05, bend=0.7, floor=0.034)
    blanket.data.materials.clear()
    blanket.data.materials.append(fabric('wool', (0.115, 0.165, 0.215), (0.50, 0.42, 0.30), 0))
    thick = blanket.modifiers.new('thick', 'SOLIDIFY')
    thick.thickness, thick.offset = 0.009, 1
    for one in blanket.data.polygons:
        one.use_smooth = True
    # 木箱の台と、その上のろうそく・缶・カップ
    for z0, z1 in ((0.032, 0.040), (0.360, 0.385)):
        for k in range(3):
            bevel(slab('slat', (-1.06, 0.84 + 0.133 * k, z0), (-0.62, 0.966 + 0.133 * k, z1), box, 0), 0.004, 2)
    for x in (-1.06, -0.645):
        for y0 in (0.84, 1.215):
            bevel(slab('post', (x, y0, 0.032), (x + 0.026, y0 + 0.026, 0.36), box, 0), 0.004, 2)
    for k in range(3):
        for y0 in (0.832, 1.236):
            bevel(slab('side', (-1.06, y0, 0.052 + 0.104 * k), (-0.62, y0 + 0.012, 0.142 + 0.104 * k), box, 0), 0.004, 2)
        bevel(slab('side', (-0.628, 0.84, 0.052 + 0.104 * k), (-0.616, 1.24, 0.142 + 0.104 * k), box, 0), 0.004, 2)
    for spot, r, tall in CANDLES:
        candle((spot[0], spot[1], spot[2] - tall), r, tall, wax, wick)
    cup = lathe('cup', [(0, 0.004), (0.031, 0.004), (0.036, 0.012), (0.038, 0.085), (0.035, 0.085), (0.033, 0.014), (0, 0.012)], painted('enamel', (0.62, 0.64, 0.63), 0.3, amount=0.8, under=(0.03, 0.03, 0.04), radius=0.006), 32)
    cup.location = (-0.73, 0.93, 0.385)
    torus('ear', (-0.688, 0.93, 0.430), (0, 1, 0), 0.022, 0.0045, metal, 8, 16)
    # 缶詰の山と、倒れた空き缶
    place = [(-1.03, 0.60), (-0.935, 0.60), (-0.84, 0.60), (-0.99, 0.585), (-0.89, 0.605), (-0.94, 0.59)]
    for k, (x, y0) in enumerate(place):
        tin((x + RANDOM.uniform(-0.004, 0.004), y0, 0.032 + (0 if k < 3 else 0.118 if k < 5 else 0.236)), label, metal, orange, leaf, RANDOM.uniform(-28, 28))
    tin((-0.70, 0.40, 0.076), label, metal, orange, leaf, 40, Matrix.Rotation(math.radians(24), 4, 'Z') @ Matrix.Rotation(math.radians(90), 4, 'X'))
    tin((-0.47, 0.53, 0.032), label, metal, orange, leaf, -12)
    # 水の入れ物
    clear = painted('jug', (0.46, 0.55, 0.60), 0.24, amount=0.0, dirty=0.35, mottle=0.08)
    for x, y0, turn in ((-0.46, 1.10, 0.4), (-0.30, 1.16, 1.9)):
        body = [(0, 0), (0.070, 0), (0.078, 0.008), (0.080, 0.060), (0.075, 0.072), (0.080, 0.084), (0.080, 0.150), (0.070, 0.185), (0.040, 0.222), (0.022, 0.236), (0.021, 0.262), (0, 0.262)]
        lathe('jug', body, clear, 36, (x, y0, 0.032))
        lathe('cap', [(0, 0.258), (0.024, 0.258), (0.024, 0.282), (0, 0.282)], blue, 24, (x, y0, 0.032))
        c, s = math.cos(turn), math.sin(turn)
        pipe('grip', [(x + c * r, y0 + s * r, 0.032 + z) for r, z in ((0.030, 0.226), (0.075, 0.222), (0.092, 0.185), (0.078, 0.150))], 0.010, clear, 10)
    # 絵の具と筆
    pot((0.30, 0.30, 0.032), orange, metal, 0.4)
    pot((0.50, 0.22, 0.032), blue, metal, 2.2)
    pot((0.115, 0.205, 0.032), cream, metal, 4.0)
    pipe('brush', [(0.33, 0.265, 0.170), (0.23, 0.330, 0.160), (0.12, 0.40, 0.152)], [0.006, 0.0085, 0.006], box, 8)
    pipe('hair', [(0.33, 0.265, 0.170), (0.352, 0.250, 0.171), (0.385, 0.229, 0.168)], [0.010, 0.0125, 0.004], orange, 10)
    for k in range(16):
        a, r = RANDOM.uniform(0, TAU), RANDOM.uniform(0.004, 0.017)
        lathe('blot', [(0, 0.0014), (r * 0.8, 0.0012), (r, 0)][::-1], (orange, blue, cream)[k % 3], 12, (0.32 + math.cos(a) * RANDOM.uniform(0.1, 0.34), 0.26 + math.sin(a) * RANDOM.uniform(0.02, 0.18), 0.036))
    # 壁と天井の、下地の鉄骨と、つるした作業灯
    for x in (-1.185, 1.135):
        bevel(slab('stud', (x, 0.02, 0.0), (x + 0.05, 0.075, 2.40), rust, 0), 0.006, 2)
    for y0 in (0.02, 0.62, 1.24):
        bevel(slab('joist', (-1.2, y0, 2.335), (1.2, y0 + 0.055, 2.395), rust, 0), 0.006, 2)
    pipe('cable', [(-1.12, 0.10, 2.33), (-0.92, 0.36, 2.22), (-0.66, 0.60, 2.31), (LAMP[0], LAMP[1], 2.20), (LAMP[0], LAMP[1], LAMP[2] + 0.13)], 0.0075, dark, 8)
    lathe('cap', [(0, 0.150), (0.017, 0.150), (0.021, 0.140), (0.023, 0.085), (0.034, 0.075), (0.035, 0.060), (0, 0.060)][::-1], dark, 24, (LAMP[0], LAMP[1], LAMP[2]))
    lathe('bulb', [(0.0, -0.045), (0.018, -0.040), (0.030, -0.022), (0.032, 0.0), (0.026, 0.026), (0.014, 0.048), (0.013, 0.064)], shining('Bulb', (1.0, 0.62, 0.26)), 24, tuple(LAMP))
    for k in range(6):
        a = k / 6 * TAU
        pipe('wire', [(LAMP[0] + math.cos(a) * r, LAMP[1] + math.sin(a) * r, LAMP[2] + z) for r, z in ((0.034, 0.068), (0.052, 0.030), (0.054, -0.020), (0.034, -0.062), (0.006, -0.074))], 0.0026, metal, 6)
    for z, r in ((0.030, 0.052), (-0.020, 0.054)):
        torus('cage', (LAMP[0], LAMP[1], LAMP[2] + z), (0, 0, 1), r, 0.0026, metal, 6, 28)


# ろうそくの先（火のともる所）・太さ・高さ。サイトの側（lib/stage/portal/den.ts）と同じ
CANDLES = (((-0.95, 0.99, 0.510), 0.024, 0.125), ((-0.85, 1.12, 0.560), 0.021, 0.175), ((-0.62, 0.24, 0.135), 0.027, 0.103), ((0.86, 0.42, 0.175), 0.025, 0.143))
LAMP = Vector((-0.30, 0.66, 2.02))


def flap():
    """開き戸の裏：鉄の枠・筋交い・押し上げる腕・蝶番"""
    frame, metal, dark, amber = iron('frame', (0.13, 0.135, 0.14), much=0.7), steel(), black(), painted('amber', (0.70, 0.24, 0.03), 0.5, amount=1.0)
    long, tall, y = 1.182, 2.382, 0.14
    for lo, hi in (((0.01, y, 0.01), (long, y + 0.055, 0.075)), ((0.01, y, tall - 0.075), (long, y + 0.055, tall - 0.01)), ((0.01, y, 0.075), (0.075, y + 0.055, tall - 0.075)), ((long - 0.065, y, 0.075), (long, y + 0.055, tall - 0.075)), ((0.075, y, 1.155), (long - 0.065, y + 0.055, 1.225))):
        bevel(slab('beam', lo, hi, frame, 0), 0.006, 2)
    for z0, z1 in ((0.075, 1.155), (1.225, tall - 0.075)):
        a, b = Vector((0.10, y + 0.028, z0 + 0.03)), Vector((long - 0.09, y + 0.028, z1 - 0.03))
        way = b - a
        one = slab('brace', (-0.022, -0.016, 0), (0.022, 0.016, way.length), frame, 0)
        bevel(one, 0.004, 2)
        one.matrix_world = Matrix.Translation(a) @ way.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    bevel(slab('hub', (0.42, y + 0.02, 1.02), (0.76, y + 0.085, 1.36), metal, 0), 0.018, 3)
    for x in (0.47, 0.71):
        for z in (1.07, 1.31):
            one = lathe('bolt', [(0, 0.014), (0.015, 0.014), (0.017, 0)][::-1], dark, 6)
            one.matrix_world = Matrix.Translation((x, y + 0.085, z)) @ Matrix.Rotation(-math.pi / 2, 4, 'X')
    pipe('ram', [(0.59, y + 0.09, 1.19), (0.36, y + 0.115, 1.19), (0.10, y + 0.10, 1.19)], 0.034, dark, 18)
    pipe('rod', [(0.10, y + 0.10, 1.19), (0.0, y + 0.075, 1.19)], 0.019, metal, 14)
    for x in (0.40, 0.33):
        torus('band', (x, y + 0.111, 1.19), (1, -0.05, 0), 0.036, 0.0075, amber, 8, 24)
    for z in (0.24, 2.14):
        lathe('hinge', [(0, -0.09), (0.028, -0.09), (0.030, -0.085), (0.030, 0.085), (0.028, 0.09), (0, 0.09)], metal, 24, (0.0, y - 0.02, z))
        bevel(slab('leaf', (0.0, y, z - 0.07), (0.17, y + 0.062, z + 0.07), dark, 0), 0.006, 2)
    for k, mat in ((0, dark), (1, amber)):
        pipe('hose', [(0.05, y + 0.07, 1.62 - 0.05 * k), (0.20, y + 0.10, 1.52 - 0.06 * k), (0.42, y + 0.095, 1.44 - 0.05 * k), (0.52, y + 0.08, 1.33)], 0.0105, mat, 10)
    slab('back', (0.02, y - 0.002, 0.02), (long - 0.01, y + 0.006, tall - 0.02), painted('back', (0.155, 0.165, 0.17), 0.6, 0.3, dirty=1.0, amount=0.8, vary=0.03), 0)


MAKERS = {'den': (den, 2048, ((-6, 16), (30, 30), (0, 4))), 'flap': (flap, 1024, ((160, 14), (205, 10)))}
if __name__ == '__main__':
    for name in arguments() or MAKERS:
        start()
        make, size, views = MAKERS[name]
        craft(name, make, size, views, shade=0.8, far=0.35)
