"""
The Last of Us の世界の道に残された、歌と声の道具：古い椅子に立てかけたギターと、野外用の無線機。どちらも、はじめから自分で作る。
長さは m、足もとが原点、正面が -y。ギターの飾りは、うさぎ（もとのゲームの絵柄は使わない）

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_song.py -- [song | radio]
できたら: node scripts/pack-models.mjs last song radio
"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).parent))
from kit import arguments, bevel, mesh, slab, start  # noqa: E402
from shapes import lathe  # noqa: E402
from craft import Skin, beam, craft, painted, pipe, plain, timber  # noqa: E402
from make_arms import curve, cut, dark, nickel, plate, rabbit, screw, words  # noqa: E402

TAU = math.tau


def moved(make, way):
    """make() で置いた物を、まとめて動かす"""
    before = set(bpy.data.objects)
    make()
    bpy.context.view_layer.update()
    for one in set(bpy.data.objects) - before:
        one.matrix_world = way @ one.matrix_world


def varnished(name, colour, line, rough=0.30, fine=230, long_=3.0, wear=0.5):
    """つやのある塗りの下に、細かい木目が見える板。ふちと、弾いてすれた所は、塗りがはげている"""
    s = Skin(name, colour, rough)
    grain = s.noise((fine, fine, long_), 5, 0.15)
    wide = s.noise((fine * 0.16, fine * 0.16, long_ * 0.5), 4, 0.6)
    s.paint(line, s.math('MULTIPLY', s.ramp(grain, 0.46, 0.70), 0.55)).paint(tuple(min(1, c * 1.35) for c in colour), s.math('MULTIPLY', s.ramp(wide, 0.46, 0.70), 0.5))
    s.paint(tuple(c * 0.5 for c in colour), s.math('MULTIPLY', s.ramp(s.noise(5.5, 6), 0.52, 0.74), 0.45))
    # 細かいすり傷
    s.dull(0.62, s.ramp(s.noise((34, 34, 34), 7), 0.50, 0.66)).raise_(grain, 0.00008)
    s.worn((0.44, 0.31, 0.18), 0.0042, wear, 0.75, grain=60).grime((0.035, 0.022, 0.012), 0.014, 0.8, 40)
    return s.tint(0.03).done()


# ---- ギター：まっすぐ立てて組む。胴の底が z = 0、弦のある面が -y ----

HALF = [(0.0, 0.000), (0.070, 0.0015), (0.135, 0.017), (0.180, 0.055), (0.1985, 0.108), (0.194, 0.163), (0.168, 0.213), (0.1405, 0.252), (0.1325, 0.290), (0.139, 0.332), (0.1455, 0.376), (0.1405, 0.424), (0.1130, 0.468), (0.065, 0.494), (0.0, 0.500)]
DEEP, NUT, LONG = 0.108, 0.8577, 0.645      # 胴の厚み・上駒の高さ・弦の長さ
HOLE = 0.361


def body_line(inset=0.0):
    """胴の輪郭。inset だけ内側へ寄せる"""
    half = np.array(curve(HALF, 6))
    line = np.vstack([half, half[1:-1][::-1] * (-1, 1)])
    if inset:
        after, before = np.roll(line, -1, 0), np.roll(line, 1, 0)
        way = after - before
        way /= np.linalg.norm(way, axis=1)[:, None]
        line = line + np.stack([-way[:, 1], way[:, 0]], 1) * inset
    return [tuple(p) for p in line]


def at_fret(n):
    return NUT - LONG * (1 - 2 ** (-n / 12))


def guitar():
    top = varnished('spruce', (0.50, 0.235, 0.068), (0.27, 0.105, 0.028), 0.26)
    side = varnished('mahogany', (0.105, 0.036, 0.018), (0.035, 0.012, 0.007), 0.28, 120, 9)
    neck_ = varnished('neck', (0.155, 0.065, 0.030), (0.060, 0.022, 0.011), 0.42, 130, 6)
    ebony = varnished('ebony', (0.030, 0.020, 0.015), (0.012, 0.008, 0.007), 0.40, 200, 6, 0.15)
    cream, steel, black, bone = painted('cream', (0.58, 0.48, 0.30), 0.35, amount=0.2, radius=0.001, dirty=0.8, reach=0.004, scale=9), nickel(), dark(), painted('bone', (0.66, 0.61, 0.48), 0.4, amount=0.1, radius=0.001, dirty=0.7, reach=0.003, scale=9)
    shell = painted('shell', (0.62, 0.63, 0.58), 0.22, 0.25, amount=0.1, radius=0.0005, dirty=0.4, reach=0.002, scale=14, mottle=0.5)
    front = -DEEP / 2

    # 胴：横の板と、少し内側の表の板。響き穴は、奥までくり抜く
    box = plate('box', body_line(), DEEP - 0.004, side, 0)
    box.location.y = DEEP / 2
    face = plate('face', body_line(0.003), 0.004, top, 0)
    face.location.y = front + 0.004
    bore = lathe('bore', [(0, -0.2), (0.050, -0.2), (0.050, 0.075), (0, 0.075)], black, 48)
    bore.matrix_world = Matrix.Translation((0, front, HOLE)) @ Matrix.Rotation(-math.pi / 2, 4, 'X') @ bore.matrix_world
    cut(box, bore)
    cut(face, bore)
    for y in (front + 0.0022, -front - 0.0012):
        pipe('binding', [(x, y, z) for x, z in body_line(0.0012)], 0.0026, cream, 6, closed=True)
    # 響き穴のまわりの、輪の飾り
    for radius, thick, mat in ((0.0535, 0.0009, black), (0.0565, 0.0016, cream), (0.0600, 0.0013, black), (0.0640, 0.0016, shell), (0.0680, 0.0009, black)):
        pipe('rose', [(math.cos(a) * radius, front, HOLE + math.sin(a) * radius) for a in np.linspace(0, TAU, 57)[:-1]], thick, mat, 5, closed=True)
    # 指で傷むのを防ぐ、黒い板
    guard = curve([(0.024, 0.424), (0.060, 0.408), (0.094, 0.360), (0.098, 0.300), (0.082, 0.262), (0.058, 0.268), (0.050, 0.296)], 5)
    guard += [(math.cos(a) * 0.0705, HOLE + math.sin(a) * 0.0705) for a in np.linspace(-0.78, 1.05, 12)]
    plate('guard', guard[::-1], 0.0016, varnished('tortoise', (0.075, 0.020, 0.010), (0.012, 0.006, 0.005), 0.16, 26, 26, 0.1), 0).location.y = front

    # 下駒と、弦を留める 6 本のピン
    saddle = NUT - LONG
    wing = curve([(-0.077, saddle - 0.006), (-0.070, saddle + 0.007), (-0.036, saddle + 0.008), (-0.028, saddle + 0.014), (0.028, saddle + 0.014), (0.036, saddle + 0.008), (0.070, saddle + 0.007), (0.077, saddle - 0.006), (0.066, saddle - 0.017), (0, saddle - 0.022), (-0.066, saddle - 0.017)], 4)
    one = plate('bridge', wing, 0.0085, ebony, 0.0022)
    one.location.y = front
    one = slab('saddle', (-0.037, front - 0.0125, saddle - 0.0012), (0.037, front - 0.007, saddle + 0.0012), bone, 0.0006)
    spots = [(k - 2.5) for k in range(6)]
    for k in spots:
        pin = lathe('pin', [(0.0034, 0), (0.0036, 0.002), (0.0022, 0.0042), (0, 0.0046)], bone, 16)
        pin.matrix_world = Matrix.Translation((k * 0.0108, front - 0.0085, saddle - 0.0135)) @ Matrix.Rotation(math.pi / 2, 4, 'X')

    # さお：指板の裏は丸い。胴の付け根は、かかとの形に太くなる
    rows = []
    for z, half, deep in ((0.440, 0.028, 0.090), (0.470, 0.0275, 0.088), (0.488, 0.0272, 0.066), (0.506, 0.0268, 0.034), (0.530, 0.0264, 0.0235), (0.70, 0.0240, 0.0215), (NUT + 0.004, 0.0216, 0.0200)):
        rows.append([(math.cos(a) * half, front - 0.0035 + math.sin(a) * deep, z) for a in np.linspace(math.pi, 0, 15)])
    verts = [v for row in rows for v in row]
    n = len(rows[0])
    faces = [(i * n + j, i * n + j + 1, (i + 1) * n + j + 1, (i + 1) * n + j) for i in range(len(rows) - 1) for j in range(n - 1)]
    faces += [(i * n + n - 1, i * n, (i + 1) * n, (i + 1) * n + n - 1) for i in range(len(rows) - 1)] + [tuple(range(n))[::-1], tuple(range(len(verts) - n, len(verts)))]
    shaft = mesh('shaft', verts, faces, [neck_], smooth=True)
    bpy.context.view_layer.objects.active = shaft
    bpy.ops.object.select_all(action='DESELECT')
    shaft.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')

    wide = lambda z: 0.0218 + (NUT - z) / 0.44 * 0.0068
    board = front - 0.0035
    low = HOLE + 0.0535
    one = plate('board', [(-wide(low), low), (wide(low), low), (wide(NUT), NUT), (-wide(NUT), NUT)], 0.0058, ebony, 0.0008)
    one.location.y = board
    ahead = board - 0.0058
    for k in range(1, 21):
        z = at_fret(k)
        if z > low:
            pipe('fret', [(-wide(z) + 0.0006, ahead, z), (wide(z) - 0.0006, ahead, z)], 0.0009, steel, 6)
    slab('nut', (-0.0220, ahead - 0.0022, NUT), (0.0220, board, NUT + 0.0048), bone, 0.0008)
    # 指板の飾り：うさぎと、丸い印
    rabbit((0, ahead, (at_fret(2) + at_fret(3)) / 2 + 0.0004), 0.0300, (shell, black), deep=0.0004)
    for k in (5, 7, 9, 12, 15):
        for x in ((-0.0095, 0.0095) if k == 12 else (0,)):
            dot = lathe('dot', [(0.0034, 0), (0.0034, 0.0004), (0, 0.0004)], shell, 20)
            dot.matrix_world = Matrix.Translation((x, ahead, (at_fret(k) + at_fret(k - 1)) / 2)) @ Matrix.Rotation(math.pi / 2, 4, 'X')

    # 糸倉：うしろへ少し倒れる
    tilt = Matrix.Translation((0, board, NUT + 0.004)) @ Matrix.Rotation(math.radians(-13), 4, 'X')
    crown = [(-0.0222, 0.0), (-0.0300, 0.028), (-0.0350, 0.060), (-0.0372, 0.165), (-0.0290, 0.178), (-0.0100, 0.1745), (0, 0.183), (0.0100, 0.1745), (0.0290, 0.178), (0.0372, 0.165), (0.0350, 0.060), (0.0300, 0.028), (0.0222, 0.0)]
    head = plate('head', crown[::-1], 0.0155, neck_, 0.0016)
    head.matrix_world = tilt @ Matrix.Translation((0, 0.0155, 0)) @ head.matrix_world
    skin = plate('skin', [(x * 0.965, z * 0.985 + 0.001) for x, z in crown[::-1]], 0.0014, ebony, 0)
    skin.matrix_world = tilt @ skin.matrix_world
    for one in rabbit((0, -0.0014, 0.128), 0.034, (shell, black), deep=0.0005):
        one.matrix_world = tilt @ one.matrix_world
    pegs = []
    for s in (-1, 1):
        for k in range(3):
            z = 0.040 + k * 0.046
            post = lathe('post', [(0.0052, 0), (0.0052, 0.0022), (0.0031, 0.0026), (0.0031, 0.0170), (0.0036, 0.0178), (0.0036, 0.0200), (0, 0.0206)], steel, 18)
            post.matrix_world = tilt @ Matrix.Translation((s * 0.0215, -0.0014, z)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
            pegs.append(tilt @ Vector((s * 0.0215 - s * 0.0031, -0.0130, z)))
            stem = lathe('stem', [(0.0021, 0), (0.0021, 0.017)], steel, 10)
            stem.matrix_world = tilt @ Matrix.Translation((s * 0.0340, 0.0085, z)) @ Matrix.Rotation(s * math.pi / 2, 4, 'Y')
            knob = lathe('knob', [(0, 0), (0.0045, 0.001), (0.0085, 0.006), (0.0092, 0.011), (0.0060, 0.0165), (0, 0.0175)], bone, 16)
            knob.matrix_world = tilt @ Matrix.Translation((s * 0.0505, 0.0085, z)) @ Matrix.Rotation(s * math.pi / 2, 4, 'Y') @ Matrix.Scale(0.45, 4, (0, 1, 0))
            slab_ = slab('gear', (-0.007, 0, -0.010), (0.007, 0.0065, 0.010), steel, 0.0015)
            slab_.matrix_world = tilt @ Matrix.Translation((s * 0.0265, 0.0155, z)) @ slab_.matrix_world
    # 弦。低い弦は左の糸巻きへ、高い弦は右へ。1 本だけ、切れて垂れている
    order = [0, 1, 2, 5, 4, 3]
    for i, k in enumerate(spots):
        thick = 0.00105 - 0.00011 * i
        a, b, c = Vector((k * 0.0108, front - 0.0085, saddle - 0.0125)), Vector((k * 0.0106, front - 0.0135, saddle)), Vector((k * 0.0070, ahead - 0.0026, NUT + 0.0024))
        if i == 4:
            pipe('string', [c, c + Vector((0.004, -0.010, -0.030)), c + Vector((0.020, -0.026, -0.075)), c + Vector((0.045, -0.030, -0.105)), c + Vector((0.060, -0.018, -0.150))], thick, steel, 4)
            pipe('string', [c, pegs[order[i]]], thick, steel, 4)
            continue
        pipe('string', [a, b, c, pegs[order[i]]], thick, steel, 4)
    # 肩ひもの留め具
    for at, turn in (((0, 0, 0), math.pi), ((0.030, 0.012, 0.497), 0.35)):
        button = lathe('button', [(0.0035, 0), (0.0035, 0.007), (0.0065, 0.010), (0.0060, 0.014), (0, 0.015)], steel, 16)
        button.matrix_world = Matrix.Translation(at) @ Matrix.Rotation(turn, 4, 'Y')


# ---- 椅子 ----

def chair():
    """台所にあったような、古い木の椅子。脚は四角く、背は横木が 3 本"""
    wood = timber('chair', (0.170, 0.085, 0.042), (0.052, 0.025, 0.014), (0.36, 0.235, 0.140), grey=0.42, vary=0.16, scale=3.4)
    seat, wide, deep, slim = 0.452, 0.205, 0.195, 0.036
    for s in (-1, 1):
        beam('leg', (s * (wide + 0.012), -deep - 0.012, 0), (s * (wide - 0.012), -deep + 0.010, seat - 0.018), slim, slim, wood, (0, 1, 0), 0.005)
        # うしろの脚は、そのまま背の柱になって、反る
        spine = [(s * (wide + 0.004), deep + 0.040, 0), (s * (wide - 0.004), deep + 0.004, seat - 0.04), (s * (wide - 0.004), deep + 0.012, seat + 0.16), (s * (wide - 0.002), deep + 0.062, seat + 0.50)]
        for a, b in zip(spine, spine[1:]):
            beam('post', a, b, slim, slim, wood, (0, 1, 0), 0.005)
        for z in (0.165, 0.285):
            beam('rung', (s * wide, -deep, z), (s * wide, deep + 0.020, z), 0.020, 0.026, wood, round_=0.006)
        beam('apron', (s * (wide - 0.006), -deep, seat - 0.050), (s * (wide - 0.006), deep, seat - 0.050), 0.020, 0.062, wood, round_=0.003)
        lathe('cap', [(0.020, 0), (0.022, 0.006), (0.016, 0.016), (0, 0.020)], wood, 20, (s * (wide - 0.002), deep + 0.063, seat + 0.495))
    beam('rung', (-wide, -deep - 0.002, 0.225), (wide, -deep - 0.002, 0.225), 0.022, 0.026, wood, round_=0.006)
    for y in (-deep + 0.004, deep):
        beam('apron', (-wide, y, seat - 0.050), (wide, y, seat - 0.050), 0.020, 0.062, wood, round_=0.003)
    # 座面：4 枚の板。1 枚は、欠けて短い
    edges = np.linspace(-wide - 0.022, wide + 0.022, 5)
    for k, (l, r) in enumerate(zip(edges, edges[1:])):
        far = deep + (0.012 if k not in (0, 3) else -0.026)
        one = slab('seat', (l + 0.0012, -deep - 0.036 + (0.020 if k == 2 else 0), seat - 0.020), (r - 0.0012, far, seat), wood, 0.006)
        one.rotation_euler.y = math.radians((0.5, -0.3, 0.4, -0.6)[k])
    # 背の横木。少しうしろへ、弓なりに反る
    for z, tall in ((0.165, 0.048), (0.295, 0.048), (0.455, 0.092)):
        y = deep + 0.012 + 0.050 * max(0, (z - 0.16) / 0.34)
        rows = [(x, y + 0.026 * (1 - (x / wide) ** 2)) for x in np.linspace(-wide + 0.006, wide - 0.006, 13)]
        verts = [(x, y0 + dy, seat + z + dz) for x, y0 in rows for dy, dz in ((-0.007, -tall / 2), (0.007, -tall / 2), (0.007, tall / 2 + (0.018 * (1 - (x / wide) ** 2) if tall > 0.06 else 0)), (-0.007, tall / 2 + (0.018 * (1 - (x / wide) ** 2) if tall > 0.06 else 0)))]
        faces = [(i * 4 + j, i * 4 + (j + 1) % 4, (i + 1) * 4 + (j + 1) % 4, (i + 1) * 4 + j) for i in range(len(rows) - 1) for j in range(4)] + [(3, 2, 1, 0), tuple(len(verts) - 4 + j for j in range(4))]
        one = mesh('slat', verts, faces, [wood])
        bevel(one, 0.003, 2)


def song():
    """椅子の座面に立ち、背にもたれたギター"""
    chair()
    moved(guitar, Matrix.Translation((0.018, 0.028, 0.4545)) @ Matrix.Rotation(math.radians(-7), 4, 'Z') @ Matrix.Rotation(math.radians(-11.5), 4, 'X') @ Matrix.Rotation(math.radians(3.5), 4, 'Y'))


# ---- 無線機 ----

def radio():
    """野外用の無線機。左に周波数の目盛り、右に音の出る格子。受話器は、横の受けに掛かっている"""
    olive = painted('olive', (0.075, 0.088, 0.045), 0.62, 0.1, (0.30, 0.29, 0.27), 0.7, 0.0045, 0.9, (0.060, 0.047, 0.030), 0.9, 0.022, 0.06, 5, 0.3)
    pane = painted('pane', (0.026, 0.029, 0.022), 0.55, 0.1, (0.26, 0.25, 0.23), 0.7, 0.002, 0.7, (0.060, 0.047, 0.030), 0.8, 0.010, 0.04, 7, 0.2)
    black, steel, pale = dark(), nickel(), painted('pale', (0.56, 0.52, 0.40), 0.5, amount=0.2, radius=0.0006, dirty=0.6, reach=0.004, scale=9)
    red, warm = painted('red', (0.36, 0.030, 0.020), 0.4, amount=0.4, radius=0.001, dirty=0.5, reach=0.004, scale=9), plain('Lit', (0.70, 0.40, 0.14), 0.4, glow=(1.0, 0.46, 0.12))
    w, d, h = 0.170, 0.066, 0.215
    slab('case', (-w, -d, 0.012), (w, d, h), olive, 0.013)
    for x in (-w + 0.03, w - 0.03):
        for y in (-0.040, 0.040):
            lathe('foot', [(0.012, 0), (0.014, 0.004), (0.012, 0.014)], black, 18, (x, y, 0))
    f = -d - 0.0005
    slab('panel', (-w + 0.014, f - 0.004, 0.026), (w - 0.014, f + 0.004, h - 0.014), pane, 0.003)
    f -= 0.004
    for x in (-w + 0.022, w - 0.022):
        for z in (0.034, h - 0.022):
            screw(x, z, f - 0.0008, steel, 0.0038, 30 + x * 400 + z * 100)
    # 周波数の窓：灯りのついた横長の目盛りと、赤い針
    slab('frame', (-0.142, f - 0.006, 0.142), (0.040, f, 0.190), black, 0.003)
    slab('Lit', (-0.136, f - 0.0070, 0.147), (0.034, f - 0.0060, 0.185), warm, 0)
    for k in range(27):
        x = -0.130 + k * 0.158 / 26
        slab('tick', (x - 0.0005, f - 0.0078, 0.158), (x + 0.0005, f - 0.0068, 0.170 if k % 5 == 0 else 0.164), black, 0)
    for k, text in enumerate(('88', '92', '96', '100', '104', '108')):
        words(text, 0.0100, (-0.130 + k * 0.158 / 5 * 0.98 + 0.002, f - 0.0074, 0.1775), black, deep=0.0004)
    slab('needle', (-0.0535, f - 0.0085, 0.148), (-0.0517, f - 0.0070, 0.184), red, 0)
    # 目盛りの丸いつまみ・小さなつまみ・切り替え
    for x, z, r in ((-0.098, 0.082, 0.037), (-0.030, 0.100, 0.0165), (-0.030, 0.058, 0.0165), (0.016, 0.100, 0.0165), (0.016, 0.058, 0.0165)):
        base = lathe('base', [(r * 1.22, 0), (r * 1.22, 0.002), (r * 1.1, 0.003), (0, 0.003)], steel if r > 0.03 else black, 40)
        grip = lathe('grip', [(r * 0.98, 0.002), (r, 0.006), (r * 0.95, 0.018), (r * 0.86, 0.021), (r * 0.5, 0.0215), (0, 0.0205)], black, 48)
        for i, v in enumerate(grip.data.vertices):
            if 0.004 < v.co.z < 0.019 and i % 4 < 2:
                v.co.x *= 0.955
                v.co.y *= 0.955
        turn = Matrix.Translation((x, f, z)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
        base.matrix_world, grip.matrix_world = turn, turn @ Matrix.Rotation(r * 60, 4, 'Z')
        mark = slab('mark', (-0.0010, r * 0.30, 0.0208), (0.0010, r * 0.90, 0.0222), pale, 0)
        mark.matrix_world = turn @ Matrix.Rotation(r * 60 + 0.5, 4, 'Z')
        for k in range(9):
            a = math.radians(225 - k * 33.75)
            tick = slab('tick', (r * 1.30, -0.0006, 0), (r * 1.45, 0.0006, 0.0006), pale, 0)
            tick.matrix_world = turn @ Matrix.Rotation(a, 4, 'Z')
    # 音の出る格子
    slab('mesh', (0.052, f - 0.0010, 0.044), (0.142, f, 0.186), black, 0)
    for k in range(11):
        z = 0.048 + k * 0.0130
        one = slab('bar', (0.050, f - 0.0060, z), (0.144, f - 0.0012, z + 0.0070), olive, 0.0016)
        one.rotation_euler.x = 0
    for x in (0.050, 0.140):
        slab('bar', (x, f - 0.0068, 0.042), (x + 0.006, f, 0.190), olive, 0.0016)
    words('SORA', 0.0150, (-0.018, f - 0.0004, 0.1330), pale, deep=0.0004, wide=1.2)
    words('FIELD RADIO', 0.0070, (-0.018, f - 0.0004, 0.1205), pale, deep=0.0004, wide=1.2)
    rabbit((0.0, d + 0.001, 0.12), 0.06, (pale, black), turn=(90, 0, 180), deep=0.0006)
    # 取っ手と、伸びたアンテナ
    pipe('handle', [(-0.110, 0, h - 0.004), (-0.110, 0, h + 0.020), (-0.098, 0, h + 0.034), (0.050, 0, h + 0.034), (0.062, 0, h + 0.020), (0.062, 0, h - 0.004)], 0.0062, black, 12)
    root = Vector((0.142, 0.030, h - 0.002))
    lathe('socket', [(0.013, 0), (0.013, 0.010), (0.009, 0.018), (0, 0.018)], steel, 24, tuple(root))
    way = Vector((0.16, 0.05, 1.0)).normalized()
    at = root + Vector((0, 0, 0.014))
    for thick, long_ in ((0.0042, 0.14), (0.0032, 0.14), (0.0023, 0.15), (0.0015, 0.17)):
        pipe('mast', [at, at + way * long_], thick, steel, 10)
        at = at + way * long_
    lathe('tip', [(0.0030, 0), (0.0036, 0.003), (0, 0.008)], steel, 12, tuple(at))
    # 受話器：左の横に掛かり、巻いたコードが垂れる
    x = -w - 0.024
    slab('hook', (-w - 0.012, -0.022, 0.150), (-w + 0.004, 0.022, 0.176), steel, 0.002)
    slab('grip', (x - 0.015, -0.017, 0.052), (x + 0.012, 0.017, 0.178), black, 0.009)
    for z in (0.038, 0.186):
        cup = lathe('cup', [(0, 0), (0.024, 0.001), (0.027, 0.006), (0.027, 0.022), (0.018, 0.032), (0, 0.033)], black, 28)
        cup.matrix_world = Matrix.Translation((x + 0.008, 0, z)) @ Matrix.Rotation(-math.pi / 2, 4, 'Y')
    path = [Vector(p) for p in curve([(x, -0.004, 0.016), (x - 0.010, -0.024, -0.010), (x - 0.002, -0.050, 0.006), (x + 0.030, -0.076, 0.010), (x + 0.070, -0.082, 0.014), (-0.128, -0.078, 0.040)], 10)]
    coil_, n = [], len(path)
    for k in range(n * 8):
        t = k / (n * 8 - 1) * (n - 1)
        i = min(n - 2, int(t))
        p, way = path[i].lerp(path[i + 1], t - i), (path[i + 1] - path[i]).normalized()
        a, side = k * 0.86, way.orthogonal().normalized()
        coil_.append(p + (side * math.cos(a) + way.cross(side) * math.sin(a)) * 0.0056)
    pipe('cord', coil_, 0.0017, black, 5)


if __name__ == '__main__':
    makers = {'song': (song, 2048, ((22, 10), (-40, 16), (180, 8)), 34), 'radio': (radio, 1024, ((-22, 14), (150, 18)), 34)}
    for name in arguments() or makers:
        start()
        make, size, views, angle = makers[name]
        craft(f'last-{name}', make, size, views, angle, shade=0.65, far=0.16)
