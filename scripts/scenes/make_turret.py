"""
Portal 2 の世界の彩蛋に出てくる 2 羽：礼儀正しい、うさぎの番人（白い殻に、ボタンの目と蝶ネクタイ）と、月で餅をついているうさぎ。
番人の耳と脚は、サイトの側で動かすので、付け根を原点にして、別に書き出す。長さは m、足もとが原点、正面が -y。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_turret.py -- turret turret_ear turret_leg moonhare mochi
できたら: node scripts/pack-models.mjs portal
"""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).parent))
from kit import arguments, bevel, mesh, slab, start  # noqa: E402
from shapes import lathe  # noqa: E402
from cloth import capsule  # noqa: E402
from craft import craft, pipe, timber, torus  # noqa: E402
from make_hut import flat, log  # noqa: E402
from coats import Suite, coat, coated, glow  # noqa: E402
from make_lab import black, painted, plate  # noqa: E402
from make_travellers import UP, finish, head, skin  # noqa: E402

TAU = math.tau
SIDES = (-1, 1)
# 胴の真ん中の高さと、縦の半分・前後のつぶし
MID, HALF, FLAT = 0.695, 0.325, 0.92


def wide(z):
    """その高さの、胴の太さ。上は丸く、下は少しすぼまる"""
    t = max(-1.0, min(1.0, (z - MID) / HALF))
    return 0.180 * (1 - abs(t) ** 2.7) ** (1 / 2.1) * (1 - 0.16 * max(0.0, -t))


def on(a, z, out=0.0):
    """胴の表面の点。a は向き（度。-90 が正面）、out は、表面からの浮き"""
    r = wide(z) + out
    return Vector((math.cos(math.radians(a)) * r, math.sin(math.radians(a)) * r * FLAT, z))


def facing(a, z):
    """その点の、外の向き"""
    along, rise = on(a + 1, z) - on(a - 1, z), on(a, z + 0.004) - on(a, z - 0.004)
    return along.cross(rise).normalized()


def sheet(name, spot, nu, nv, mat, thick, round_=0.004):
    """spot(u, v)（どちらも 0〜1）で決まる面に、厚みを付ける"""
    verts = [tuple(spot(i / nu, j / nv)) for j in range(nv + 1) for i in range(nu + 1)]
    faces = [(j * (nu + 1) + i, j * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i + 1, (j + 1) * (nu + 1) + i) for j in range(nv) for i in range(nu)]
    made = mesh(name, verts, faces, [mat], smooth=True)
    solid = made.modifiers.new('thick', 'SOLIDIFY')
    solid.thickness, solid.offset = thick, -1
    if round_:
        bevel(made, round_, 2)
    return made


def turret():
    """胴。前と後ろの殻の間から、黒い中身が見える"""
    # まだ新しい番人なので、汚れも欠けもひかえめ
    suite = Suite(0.008, wear=0.35, dust=0.15)
    pale, dark, metal, amber = suite.white(dirt=0.5), suite.black(), suite.steel(), suite.dyed('bow', (0.86, 0.26, 0.035), much=0.1, dirt=0.3)
    low, top = MID - HALF, MID + HALF
    steps = [low + (top - low) * (0.5 - 0.5 * math.cos(k / 26 * math.pi)) for k in range(27)]
    core = lathe('core', [(max(0.0, wide(z) - 0.016), z) for z in steps], dark, 56)
    core.matrix_world = Matrix.Diagonal((1, FLAT, 1, 1))
    for a, b, foot in ((-90 - 77, -90 + 77, 0.425), (90 - 77, 90 + 77, 0.44)):
        # 縁へ向かうほど、裾を上げる。上は、てっぺんの少し手前で閉じる
        sheet('shell', lambda u, v: on(a + (b - a) * u, foot + 0.05 * abs(2 * u - 1) ** 3 + (top - 0.004 - foot - 0.05 * abs(2 * u - 1) ** 3) * (0.5 - 0.5 * math.cos(v * math.pi)) ** 0.92, 0.002), 34, 22, pale, 0.012)
    # 顔：黒いガラスの窓
    eye, tall, across = 0.790, 0.128, 39.0
    def face(u, v):
        t, r = u * TAU, v
        c, s = math.cos(t), math.sin(t)
        x, y = math.copysign(abs(c) ** 0.78, c) * r, math.copysign(abs(s) ** 0.78, s) * r
        return on(-90 + across * x, eye - 0.010 + tall * y, 0.004 + 0.010 * (1 - r ** 3))
    glass = suite.dyed('visor', (0.010, 0.011, 0.015), much=0, dirt=0.15, shine=0.42)
    verts, faces, n = [tuple(face(0, 0))], [], 56
    for k in range(1, 9):
        verts += [tuple(face(i / n, k / 8)) for i in range(n)]
    faces += [(0, 1 + (i + 1) % n, 1 + i)[::-1] for i in range(n)]
    faces += [(1 + (k - 1) * n + i, 1 + (k - 1) * n + (i + 1) % n, 1 + k * n + (i + 1) % n, 1 + k * n + i)[::-1] for k in range(1, 8) for i in range(n)]
    mesh('visor', verts, faces, [glass], smooth=True).data.flip_normals()
    pipe('rim', [face(i / n, 1.0) for i in range(n)], 0.0065, metal, 8, closed=True)
    # ボタンの目：左は青、右は橙。糸のばつで留めてある
    for s, hue in ((-1, coat('EyeBlue', glow, colour=(0.03, 0.40, 1.0))), (1, coat('EyeAmber', glow, colour=(1.0, 0.24, 0.02)))):
        at, way = on(-90 + s * 17.5, eye, 0.013), facing(-90 + s * 17.5, eye)
        turn = way.to_track_quat('Z', 'Y').to_matrix().to_4x4()
        for profile, mat in (([(0, 0), (0.037, 0), (0.037, 0.007), (0, 0.007)], hue), ([(0.034, 0), (0.046, 0), (0.046, 0.011), (0.042, 0.014), (0.036, 0.011), (0.034, 0.006)], dark)):
            one = lathe('eye', profile, mat, 40)
            one.matrix_world = Matrix.Translation(at) @ turn
        for tilt in (45, -45):
            c, d = (Vector((math.cos(math.radians(tilt)) * r, math.sin(math.radians(tilt)) * r, 0.011)) for r in (-0.026, 0.026))
            pipe('thread', [at + turn @ c, at + turn @ (c.lerp(d, 0.5) + Vector((0, 0, 0.003))), at + turn @ d], 0.0062, dark, 8)
    # 鼻：小さな赤い明かり（ここから、細い光が出る）
    at, way = on(-90, 0.722, 0.012), facing(-90, 0.722)
    turn = way.to_track_quat('Z', 'Y').to_matrix().to_4x4()
    for profile, mat in (([(0, 0.013), (0.007, 0.011), (0.011, 0.006), (0.012, 0)][::-1], coat('Nose', glow, colour=(1.0, 0.02, 0.02))), ([(0.011, 0), (0.019, 0), (0.018, 0.006), (0.012, 0.007)], metal)):
        one = lathe('nose', profile, mat, 24)
        one.matrix_world = Matrix.Translation(at) @ turn
    # 蝶ネクタイ
    knot = on(-90, 0.560, 0.010)
    for s in SIDES:
        loop = plate('bow', [(s * x, z) for x, z in ((0.010, 0.013), (0.050, 0.036), (0.086, 0.050), (0.098, 0.044), (0.092, 0.0), (0.098, -0.044), (0.086, -0.050), (0.050, -0.036), (0.010, -0.013))], 0.026, amber, 0.011)
        loop.data.flip_normals()  # plate の面は内を向いている（そのままだと、陰りがまるごと付いて、茶色く沈む）
        loop.matrix_world = Matrix.Translation(knot + Vector((0, 0.004, 0))) @ Matrix.Rotation(s * 0.30, 4, 'Z') @ loop.matrix_world
    tie = slab('knot', (-0.017, -0.020, -0.020), (0.017, 0.016, 0.020), amber, 0)
    bevel(tie, 0.010, 3)
    tie.location = knot + Vector((0, -0.018, 0))
    # 殻の継ぎ目・ねじ・背中のふた・耳の付け根・腰
    for z in (0.640, 0.925):
        for a in (-90 - 66, -90 + 66, 90 - 60, 90 + 60):
            one = lathe('screw', [(0, 0.003), (0.0065, 0.003), (0.0075, 0)][::-1], metal, 12)
            one.matrix_world = Matrix.Translation(on(a, z, 0.002)) @ facing(a, z).to_track_quat('Z', 'Y').to_matrix().to_4x4()
    sheet('hatch', lambda u, v: on(90 - 26 + 52 * u, 0.600 + 0.20 * v, 0.007), 12, 10, pale, 0.006, 0.003)
    for k in range(5):
        slab('vent', (-0.045, on(90, 0.66).y - 0.004, 0.640 + 0.020 * k), (0.045, on(90, 0.66).y + 0.012, 0.648 + 0.020 * k), dark, 0.002)
    for s in SIDES:
        lathe('ball', [(0.030 * math.sin(k / 10 * math.pi), -0.030 * math.cos(k / 10 * math.pi)) for k in range(11)], metal, 24, (s * 0.112, 0, 0.945))
    lathe('hip', [(0, 0.355), (0.050, 0.355), (0.085, 0.385), (0.105, 0.425), (0.10, 0.45), (0, 0.45)], dark, 40)
    for a in (-90 - 52, -90 + 52, 90):
        c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
        lathe('joint', [(0.024 * math.sin(k / 8 * math.pi), -0.024 * math.cos(k / 8 * math.pi)) for k in range(9)], metal, 20, (c * 0.082, s * 0.082, 0.400))


def turret_ear():
    """耳。付け根から上へ伸びた形。内側に、青い筋が光る"""
    suite = Suite(0.008, wear=0.35, dust=0.15)
    pale, dark, metal, line = suite.white(dirt=0.5), suite.black(), suite.steel(), coat('EarLine', glow, colour=(0.024, 0.32, 0.80))
    long = 0.46
    def half(t):
        return (0.024 + 0.044 * math.sin(min(1, t / 0.62) * math.pi / 2) ** 1.2) * math.cos(max(0, t - 0.62) / 0.38 * math.pi / 2) ** 0.62
    def spot(u, t, out=0.0, trim=1.0):
        x = 2 * u - 1
        return Vector((x * half(t) * trim, 0.020 * (1 - x * x) + 0.055 * t * t + out, 0.02 + long * t))
    sheet('ear', lambda u, v: spot(u, v * 0.985), 14, 30, pale, 0.011)
    sheet('lining', lambda u, v: spot(u, 0.07 + 0.83 * v, -0.0135, 0.70), 10, 24, dark, 0.004, 0)
    pipe('line', [spot(0.5, 0.16 + 0.60 * k / 16, -0.017) for k in range(17)], [0.0042 * min(1, k / 2 + 0.3, (16 - k) / 3 + 0.3) for k in range(17)], line, 8)
    pipe('stalk', [(0, 0, -0.012), (0, 0.004, 0.05)], [0.016, 0.020], metal, 16)


def turret_leg():
    """脚。腰の玉から外へ張り出し、膝で折れて、細く下りる"""
    suite = Suite(0.008, wear=0.35, dust=0.15)
    pale, dark, metal = suite.white(dirt=0.5), suite.black(), suite.steel()
    pipe('thigh', [(0, 0, 0), (0.045, 0, 0.022), (0.095, 0, 0.020), (0.135, 0, -0.015)], [0.013, 0.017, 0.017, 0.014], dark, 14)
    lathe('knee', [(0.019 * math.sin(k / 8 * math.pi), -0.019 * math.cos(k / 8 * math.pi)) for k in range(9)], metal, 20, (0.135, 0, -0.015))
    pipe('shin', [(0.135, 0, -0.015), (0.158, 0, -0.11), (0.172, 0, -0.23), (0.182, 0, -0.355)], [0.013, 0.015, 0.011, 0.0065], pale, 14)
    pipe('spring', [(0.120, 0, -0.012), (0.139, 0, -0.10), (0.155, 0, -0.20)], 0.0042, metal, 8)
    lathe('foot', [(0, 0), (0.017, 0.0), (0.020, 0.005), (0.016, 0.014), (0.007, 0.022), (0, 0.022)], dark, 20, (0.183, 0, -0.378))


def moonhare():
    """月のうさぎ。ねじり鉢巻きで、両手を前へ出して、飛んでくるものを受け止める"""
    fur, pink, dark, thread = flat('fur', (0.86, 0.85, 0.82), 0.30), flat('pink', (0.62, 0.30, 0.30), 0.3), flat('dark', (0.018, 0.016, 0.020), 0.1), flat('thread', (0.80, 0.74, 0.62), 0.1)
    blue, orange, cream = flat('blue', (0.035, 0.16, 0.42), 0.4), flat('orange', (0.72, 0.20, 0.035), 0.4), flat('cream', (0.84, 0.79, 0.68), 0.3)
    parts = head(fur, pink, dark, thread, pink, UP, (-7, 0, 0), mouth=True)
    body = [capsule((0, 0.02, 0.36), (0, 0.0, 0.80), 0.345, 0.26, (1, 0.92))]
    coat = [capsule((0, 0.02, 0.56), (0, 0.0, 0.82), 0.352, 0.285, (1, 0.93))]
    for s in SIDES:
        body += [capsule((s * 0.17, 0.0, 0.30), (s * 0.20, -0.05, 0.12), 0.175, 0.15), capsule((s * 0.20, -0.06, 0.11), (s * 0.22, -0.26, 0.095), 0.12, 0.10)]
        coat += [capsule((s * 0.24, 0.0, 0.82), (s * 0.40, -0.20, 0.80), 0.135, 0.13)]
        parts.append(skin([capsule((s * 0.38, -0.18, 0.80), (s * 0.31, -0.50, 0.86), 0.098, 0.085), capsule((s * 0.31, -0.50, 0.86), (s * 0.27, -0.58, 0.90), 0.095, 0.085)], fur, 260, 0.03))
        parts.append(torus('cuff', (s * 0.392, -0.215, 0.802), (-s * 0.18, -1, 0.10), 0.118, 0.026, cream, 6, 16, long=(0, 0, 1)))
        parts.append(pipe('collar', [(s * 0.19, 0.10, 1.00), (s * 0.20, -0.16, 0.95), (s * 0.13, -0.30, 0.76), (s * 0.06, -0.335, 0.54)], 0.036, cream, 7))
    parts += [skin(body, fur, 1300, 0.032), skin(coat, blue, 1100, 0.032)]
    parts.append(torus('belt', (0, 0.012, 0.555), (0, 0.02, 1), 0.352, 0.034, orange, 6, 24, long=(0, 1, 0)))
    # ねじり鉢巻き：2 本の布を、ねじり合わせて、耳の前で結ぶ
    middle, up = Vector((0, -0.045, 1.475)), Vector((0, -0.10, 1)).normalized()
    side = up.cross(Vector((0, 1, 0))).normalized()
    fore = side.cross(up)
    for k, mat in ((0, cream), (math.pi, orange)):
        ring = []
        for i in range(72):
            a, twist = i / 72 * TAU, i / 72 * TAU * 15 + k
            out = side * math.cos(a) * 0.330 + fore * math.sin(a) * 0.262
            ring.append(middle + out * (1 + 0.07 * math.cos(twist)) + up * 0.022 * math.sin(twist))
        parts.append(pipe('band', ring, 0.026, mat, 7, closed=True))
    for s in SIDES:
        root = middle + side * 0.23 + Vector((0, -0.21, 0))
        parts.append(pipe('knot', [root, root + Vector((0.03 + s * 0.045, -0.035, 0.035)), root + Vector((0.05 + s * 0.085, -0.05, 0.085 - s * 0.02))], [0.034, 0.030, 0.012], cream if s > 0 else orange, 7))
    finish('moonhare', parts, ((18, 10), (-60, 14)))


def mochi():
    """臼と杵と、つきかけの餅"""
    wood, handle = timber('wood', (0.36, 0.22, 0.12), grey=0.35), timber('handle', (0.46, 0.31, 0.17), grey=0.15)
    white_ = painted('rice', (0.86, 0.85, 0.82), 0.5, amount=0.0, dirty=0.05, mottle=0.02)
    lathe('usu', [(0, 0), (0.25, 0), (0.27, 0.03), (0.25, 0.10), (0.215, 0.18), (0.225, 0.26), (0.30, 0.36), (0.335, 0.46), (0.335, 0.52), (0.315, 0.535), (0.285, 0.525), (0.265, 0.45), (0.16, 0.36), (0, 0.34)], wood, 48)
    lathe('rice', [(0, 0.50), (0.07, 0.495), (0.15, 0.475), (0.21, 0.435), (0.235, 0.40), (0.20, 0.36)][::-1], white_, 40)
    for at, r in (((0.62, -0.18, 0), 0.085), ((0.76, -0.06, 0), 0.075), ((0.70, -0.31, 0), 0.080)):
        lathe('ball', [(r * math.sin(k / 12 * math.pi), r * 0.78 * (1 - math.cos(k / 12 * math.pi))) for k in range(13)], white_, 28, at)
    a, b = Vector((-0.44, 0.10, 0.10)), Vector((-0.26, 0.05, 0.98))
    pipe('grip', [a, a.lerp(b, 0.5), b], [0.021, 0.019, 0.021], handle, 12)
    way = (b - a).normalized()
    cross = way.cross(Vector((0.25, 1, 0))).normalized()
    hub = a + way * 0.06
    log('hammer', hub - cross * 0.16, hub + cross * 0.17, 0.082, wood, 18, 1.0)


# 名前ごとの：作り方・絵の大きさ・撮る向き・（塗り重ねる物は）欠ける角の幅（m）
MAKERS = {
    'turret': (turret, 1024, ((18, 12), (200, 14), (0, 4)), 0.0065), 'turret_ear': (turret_ear, 512, ((25, 8), (200, 8)), 0.0065), 'turret_leg': (turret_leg, 256, ((25, 8),), 0.0065),
    'mochi': (mochi, 512, ((25, 24),)),
}
if __name__ == '__main__':
    for name in arguments() or [*MAKERS, 'moonhare']:
        start()
        if name == 'moonhare':
            moonhare()
            continue
        make, size, views, *near = MAKERS[name]
        coated(name, make, size, *near, views) if near else craft(name, make, size, views)
