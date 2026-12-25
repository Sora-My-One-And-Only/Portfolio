"""
Outer Wilds の世界の彩蛋：別々の星に座って、楽器を鳴らしている旅人のうさぎたちと、たき火であぶるマシュマロ。
星の縁に、親指ほどの大きさで見えるので、耳と楽器の形がひと目で分かるよう、太く、少しゆがめて、手で彫って彩色した人形のように作る。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_travellers.py -- whistle drums banjo flute harmonica piano mallow isle
できたら: node scripts/pack-models.mjs outer
"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).parent))
from kit import arguments, start  # noqa: E402
from cloth import capsule, points, thin, union  # noqa: E402
from craft import bake, gather, pipe, ship, soften, torus, unwrap  # noqa: E402
from make_hut import block, flat, log  # noqa: E402
from rocks import rock  # noqa: E402

SIDES = (-1, 1)


def skin(parts, mat, faces, voxel=0.028, smooth=3):
    """いくつもの丸い形を、なめらかな 1 つの塊にして、1 色で塗る"""
    one = union(parts, voxel, smooth)
    thin(one, faces)
    one.data.materials.clear()
    one.data.materials.append(mat)
    one.data.polygons.foreach_set('material_index', np.zeros(len(one.data.polygons), np.int32))
    return one


def head(fur, inside, dark, thread, nose, ears, tilt=(0.0, 0.0, 0.0), mouth=False):
    """頭。ears は、左右の耳の折れ曲がり（根もとからの点の列）。tilt は、うなずき・かしげ・ふり向き（度）"""
    mid = np.array((0, -0.05, 1.23))
    parts = [capsule(mid - (0.07, 0, 0), mid + (0.07, 0, 0), 0.36, 0.36, (1, 0.93)), capsule((0, -0.28, 1.12), (0, -0.33, 1.115), 0.16, 0.13)]
    linings = []
    for line in ears:
        line = np.array(line, float)
        for a, b, ra, rb in zip(line, line[1:], (0.125, 0.135), (0.135, 0.085)):
            parts.append(capsule(a, b, ra, rb, (1, 0.52)))
        linings.append(pipe('lining', [tuple(p + (0, -0.052, 0)) for p in (line[0] * 0.6 + line[1] * 0.4, line[1], line[1] * 0.35 + line[-1] * 0.65)], [0.050, 0.070, 0.036], inside, 8))
    made = [skin(parts, fur, 1500), *linings]
    # ボタンの目に、糸のばつ
    for s in SIDES:
        at, way = Vector((s * 0.165, -0.375, 1.265)), Vector((s * 0.30, -1, 0.08)).normalized()
        made.append(log('eye', at - way * 0.03, at + way * 0.022, 0.074, dark, 14, 1.0))
        turn = way.to_track_quat('Z', 'Y')
        for t in SIDES:
            a = turn @ Vector((0.040 * t, -0.040, 0.026))
            b = turn @ Vector((-0.040 * t, 0.040, 0.026))
            made.append(pipe('cross', [at + a, at + b], 0.0135, thread, 6))
    made.append(log('nose', (0, -0.44, 1.175), (0, -0.482, 1.18), 0.040, nose, 10, 0.7))
    if mouth:
        made.append(log('mouth', (0, -0.425, 1.065), (0, -0.462, 1.065), 0.038, dark, 10, 1.0))
    pivot = Vector((0, 0, 0.95))
    turn = Matrix.Translation(pivot) @ Matrix.Rotation(math.radians(tilt[2]), 4, 'Z') @ Matrix.Rotation(math.radians(tilt[1]), 4, 'Y') @ Matrix.Rotation(math.radians(tilt[0]), 4, 'X') @ Matrix.Translation(-pivot)
    for one in made:
        one.matrix_world = turn @ one.matrix_world
    return made


UP = [[(-0.15, 0.02, 1.48), (-0.22, 0.04, 1.80), (-0.27, 0.05, 2.12)], [(0.15, 0.02, 1.48), (0.23, 0.04, 1.80), (0.26, 0.05, 2.14)]]
FOLD = [UP[0], [(0.15, 0.02, 1.48), (0.25, 0.02, 1.82), (0.50, -0.06, 1.72)]]
DROOP = [[(-0.18, 0.03, 1.46), (-0.44, 0.02, 1.52), (-0.60, -0.02, 1.16)], [(0.18, 0.03, 1.46), (0.44, 0.02, 1.54), (0.62, -0.02, 1.20)]]
BACK = [[(-0.15, 0.06, 1.48), (-0.24, 0.20, 1.76), (-0.36, 0.40, 1.98)], [(0.15, 0.06, 1.48), (0.24, 0.18, 1.78), (0.33, 0.36, 2.04)]]
SPLAY = [[(-0.16, 0.02, 1.47), (-0.32, 0.04, 1.76), (-0.52, 0.05, 2.00)], [(0.16, 0.02, 1.47), (0.30, 0.04, 1.78), (0.46, 0.05, 2.06)]]


def traveller(name, suit, fur, hands, elbows, ears, tilt, accent, extra=(), mouth=False, legs=0.0, views=((18, 10), (-60, 14))):
    """座っている旅人。hands と elbows は、左右の手とひじの場所。legs は、足の開き"""
    cloth, coat, boot = flat('suit', suit, 0.55), flat('fur', fur, 0.45), flat('boot', (0.085, 0.060, 0.055), 0.5)
    trim, brass = flat('trim', accent, 0.5), flat('brass', (0.46, 0.33, 0.14), 0.5)
    dark, thread, pink = flat('dark', (0.018, 0.016, 0.020), 0.1), flat('thread', (0.80, 0.74, 0.62), 0.1), flat('pink', (0.52, 0.22, 0.20), 0.3)
    parts = head(coat, pink, dark, thread, pink, ears, tilt, mouth)
    body = [capsule((0, 0.03, 0.32), (0, 0.0, 0.80), 0.37, 0.27, (1, 0.92))]
    for s, hand, elbow in zip(SIDES, hands, elbows):
        wide = 0.33 + legs
        body += [capsule((s * 0.17, -0.02, 0.24), (s * wide, -0.46, 0.34), 0.20, 0.155), capsule((s * wide, -0.46, 0.34), (s * (wide + 0.03), -0.74, 0.17), 0.155, 0.13)]
        body += [capsule((s * 0.25, 0.0, 0.80), elbow, 0.135, 0.115), capsule(elbow, hand, 0.115, 0.092)]
        parts.append(skin([capsule((s * (wide + 0.03), -0.80, 0.115), (s * (wide + 0.05), -0.90, 0.27), 0.150, 0.125), capsule((s * (wide + 0.03), -0.70, 0.12), (s * (wide + 0.03), -0.80, 0.12), 0.14, 0.15)], boot, 260, 0.035))
        way = (Vector(hand) - Vector(elbow)).normalized()
        parts.append(skin([capsule(tuple(Vector(hand) - way * 0.02), tuple(Vector(hand) + way * 0.055), 0.100, 0.090)], coat, 150, 0.035))
        # そで口
        parts.append(torus('cuff', tuple(Vector(hand) - way * 0.055), way, 0.090, 0.030, trim, 6, 14, long=way.orthogonal()))
    parts.append(skin(body, cloth, 2100, 0.032))
    # かぶとを留める輪・帯・ひざの当て布・背中の荷
    parts.append(torus('collar', (0, -0.02, 0.965), (0, 0.06, 1), 0.255, 0.058, brass, 8, 22, long=(0, 1, -0.06)))
    parts.append(torus('belt', (0, 0.01, 0.52), (0, 0.04, 1), 0.352, 0.036, trim, 6, 22, long=(0, 1, -0.04)))
    parts.append(block('patch', (0.17, 0.17, 0.035), (-0.30 - legs, -0.40, 0.495), (0.35, 0.05, 0.3), trim, 0.10, 0.012))
    parts.append(block('pack', (0.50, 0.26, 0.54), (0, 0.42, 0.66), (0.06, 0, 0.03), trim, 0.07, 0.05))
    for s in SIDES:
        parts.append(log('tank', (s * 0.13, 0.60, 0.40), (s * 0.13, 0.57, 0.92), 0.105, brass, 11, 0.92))
        parts.append(pipe('strap', [(s * 0.17, 0.30, 0.90), (s * 0.19, 0.10, 1.03), (s * 0.20, -0.14, 0.96), (s * 0.21, -0.27, 0.76), (s * 0.23, -0.31, 0.56)], 0.030, brass, 6))
    parts.append(pipe('wire', [(0.20, 0.48, 0.92), (0.23, 0.52, 1.20), (0.21, 0.56, 1.42)], [0.016, 0.013, 0.010], dark, 5))
    parts.append(log('bulb', (0.21, 0.555, 1.40), (0.208, 0.56, 1.48), 0.038, trim, 8, 0.8))
    finish(name, parts + list(extra), views)


def finish(name, parts, views, size=512):
    one = gather(name, parts)['']
    soften(one, 44)
    unwrap(one, 0.004)
    bake(one, size, shade=0.72, far=0.30)
    one.name = name
    ship(f'ow-{name}', [one], views)


def whistle():
    """口笛。片手は、たき火へ差し出したマシュマロの枝"""
    stick, white = flat('stick', (0.16, 0.085, 0.045)), flat('white', (0.80, 0.75, 0.66), 0.25)
    extra = [log('stick', (0.40, -0.44, 0.58), (0.20, -1.72, 0.98), 0.024, stick, 6, 0.7), log('sweet', (0.225, -1.58, 0.935), (0.195, -1.80, 1.005), 0.085, white, 10, 1.0)]
    traveller('whistle', (0.42, 0.115, 0.075), (0.58, 0.44, 0.29), [(-0.34, -0.42, 0.52), (0.38, -0.50, 0.60)], [(-0.45, -0.16, 0.56), (0.47, -0.20, 0.58)], FOLD, (-7, -6, 6), (0.62, 0.43, 0.15), extra, mouth=True)


def drums():
    """手で叩く太鼓。ひざの間にはさみ、片手を振り上げている"""
    shell, hide, cord = flat('shell', (0.36, 0.13, 0.055)), flat('hide', (0.74, 0.62, 0.42), 0.35), flat('cord', (0.66, 0.52, 0.30))
    a, b = Vector((0, -0.62, 0.02)), Vector((0, -0.54, 0.56))
    extra = [log('shell', a, b, 0.17, shell, 14, 1.5), log('hide', b - (b - a) * 0.06, b + (b - a) * 0.06, 0.272, hide, 16, 0.97), torus('hoop', b - (b - a) * 0.10, b - a, 0.262, 0.024, cord, 6, 22, long=(1, 0, 0))]
    turn = (b - a).to_track_quat('Z', 'Y')
    for k in range(9):
        t, u = k / 9 * math.tau, (k + 0.5) / 9 * math.tau
        extra.append(pipe('cord', [b - (b - a) * 0.12 + turn @ Vector((math.cos(t) * 0.262, math.sin(t) * 0.262, 0)), a + (b - a) * 0.42 + turn @ Vector((math.cos(u) * 0.212, math.sin(u) * 0.212, 0))], 0.013, cord, 5))
    traveller('drums', (0.055, 0.205, 0.215), (0.70, 0.62, 0.50), [(-0.17, -0.52, 0.66), (0.25, -0.50, 0.90)], [(-0.46, -0.22, 0.66), (0.50, -0.20, 0.78)], SPLAY, (5, 7, 0), (0.60, 0.30, 0.09), extra, legs=0.10)


def banjo():
    """バンジョー。胴を右の腰にのせ、棹を斜め上へ"""
    wood, hide, dark, pale = flat('wood', (0.30, 0.135, 0.055)), flat('hide', (0.78, 0.70, 0.54), 0.3), flat('neck', (0.105, 0.050, 0.028)), flat('string', (0.85, 0.80, 0.66), 0.1)
    mid, way = Vector((-0.15, -0.44, 0.58)), Vector((0.05, -1, 0.10)).normalized()
    along = (Vector((0.80, -0.40, 1.03)) - mid).normalized()
    along = (along - way * along.dot(way)).normalized()
    side = way.cross(along)
    extra = [log('drum', mid - way * 0.06, mid + way * 0.055, 0.285, wood, 20, 1.0), log('hide', mid + way * 0.045, mid + way * 0.072, 0.252, hide, 20, 1.0), torus('hoop', mid + way * 0.058, way, 0.272, 0.024, wood, 6, 26, long=along)]
    extra.append(pipe('neck', [mid + along * 0.22 + way * 0.045, mid + along * 0.60 + way * 0.045, mid + along * 0.98 + way * 0.040], [0.050, 0.042, 0.038], dark, 8))
    extra.append(pipe('peghead', [mid + along * 0.96 + way * 0.04, mid + along * 1.06 + way * 0.03, mid + along * 1.18 + way * 0.0], [0.045, 0.072, 0.058], wood, 8))
    for k in (-1, 1):
        for t in (1.04, 1.13):
            extra.append(log('peg', mid + along * t + side * k * 0.05 + way * 0.02, mid + along * t + side * k * 0.125 + way * 0.02, 0.018, pale, 6, 1.0))
    for k in (-1.5, -0.5, 0.5, 1.5):
        extra.append(pipe('string', [mid - along * 0.13 + side * k * 0.022 + way * 0.088, mid + along * 1.02 + side * k * 0.014 + way * 0.090], 0.0052, pale, 4))
    extra.append(block('bridge', (0.13, 0.022, 0.03), mid - along * 0.10 + way * 0.082, (0, 0, math.atan2(side.z, side.x)), dark, 0.03, 0.006))
    traveller('banjo', (0.46, 0.205, 0.045), (0.27, 0.155, 0.095), [tuple(mid + way * 0.14 + side * 0.02 - along * 0.02), tuple(mid + along * 0.70 + way * 0.05 - side * 0.02)], [(-0.50, -0.20, 0.72), (0.52, -0.18, 0.62)], UP, (3, 8, -5), (0.10, 0.24, 0.23), extra)


def flute():
    """横笛"""
    wood, ring = flat('wood', (0.50, 0.27, 0.11)), flat('ring', (0.70, 0.52, 0.22))
    a, b = Vector((-0.16, -0.475, 1.075)), Vector((0.84, -0.40, 0.99))
    extra = [log('flute', a, b, 0.040, wood, 9, 0.92)] + [torus('ring', a.lerp(b, t), b - a, 0.040, 0.012, ring, 5, 12, long=(0, 0, 1)) for t in (0.08, 0.34, 0.62, 0.90)]
    traveller('flute', (0.075, 0.125, 0.30), (0.80, 0.78, 0.72), [(0.24, -0.46, 0.985), (0.58, -0.40, 0.955)], [(-0.22, -0.44, 0.72), (0.58, -0.16, 0.70)], BACK, (2, 9, 8), (0.72, 0.50, 0.16), extra)


def harmonica():
    """ハーモニカ。両手で包んで、うつむいている"""
    metal, wood = flat('metal', (0.62, 0.60, 0.55), 0.3), flat('wood', (0.36, 0.07, 0.05))
    extra = [block('core', (0.42, 0.10, 0.045), (0, -0.485, 1.075), (0, 0, 0), wood, 0.02, 0.008), block('plate', (0.40, 0.092, 0.095), (0, -0.483, 1.075), (0, 0, 0), metal, 0.02, 0.016)]
    traveller('harmonica', (0.50, 0.33, 0.055), (0.33, 0.33, 0.36), [(-0.205, -0.455, 1.030), (0.205, -0.455, 1.030)], [(-0.48, -0.24, 0.70), (0.48, -0.24, 0.70)], DROOP, (0, 0, 0), (0.33, 0.085, 0.055), extra)


def piano():
    """さまよう月の 1 人。おもちゃのような、小さな竪型のピアノを弾いている"""
    case, trim, ivory, dark, gold = flat('case', (0.115, 0.055, 0.075)), flat('edge', (0.235, 0.115, 0.13)), flat('ivory', (0.82, 0.78, 0.68), 0.2), flat('ebony', (0.020, 0.018, 0.022), 0.1), flat('gold', (0.62, 0.43, 0.15))
    extra = [
        block('case', (1.30, 0.34, 1.02), (0, -1.22, 0.52), (0, 0, 0), case, 0.03, 0.03), block('lid', (1.42, 0.44, 0.075), (0, -1.21, 1.07), (0, 0.01, 0), trim, 0.03, 0.02),
        block('ledge', (1.34, 0.36, 0.09), (0, -0.92, 0.55), (0, 0, 0), trim, 0.03, 0.02), block('panel', (1.00, 0.04, 0.30), (0, -1.045, 0.83), (0.10, 0, 0), trim, 0.03, 0.012),
    ]
    extra += [block('key', (0.082, 0.24, 0.045), (-0.52 + 0.0866 * k, -0.89, 0.612), (0, 0, 0), ivory, 0.02, 0.008) for k in range(13)]
    extra += [block('black', (0.048, 0.14, 0.05), (-0.477 + 0.0866 * k, -0.94, 0.655), (0, 0, 0), dark, 0.03, 0.008) for k in range(12) if k % 7 not in (2, 6)]
    for s in SIDES:
        extra += [block('leg', (0.12, 0.30, 0.52), (s * 0.60, -0.92, 0.26), (0, 0, 0), case, 0.04, 0.02), log('candle', (s * 0.46, -1.06, 1.10), (s * 0.46, -1.06, 1.30), 0.045, ivory, 9, 0.85), torus('dish', (s * 0.46, -1.06, 1.115), (0, 0, 1), 0.075, 0.018, gold, 6, 14, long=(1, 0, 0))]
    traveller('piano', (0.050, 0.045, 0.062), (0.84, 0.83, 0.80), [(-0.27, -0.78, 0.74), (0.27, -0.78, 0.74)], [(-0.50, -0.30, 0.66), (0.50, -0.30, 0.66)], UP, (6, -5, 0), (0.33, 0.15, 0.46), extra, views=((150, 16), (90, 14)))


def mallow():
    """うさぎの形をしたマシュマロ。焼き色はサイトの側で付けるので、形だけ。刺してある枝は別に書き出す"""
    white, stick = flat('white', (0.82, 0.78, 0.72), 0.12), flat('stick', (0.17, 0.092, 0.050), 0.6)
    puff = skin([
        capsule((0, 0, -0.10), (0, 0, 0.12), 0.40, 0.385, (1, 0.90)), capsule((-0.12, 0, 0.12), (0.12, 0, 0.12), 0.34, 0.34, (1, 0.90)),
        capsule((-0.17, 0.02, 0.44), (-0.21, 0.02, 0.72), 0.125, 0.115, (1, 0.72)), capsule((0.17, 0.02, 0.44), (0.20, 0.02, 0.70), 0.125, 0.115, (1, 0.72)), capsule((0, -0.33, 0.02), (0, -0.36, 0.02), 0.10, 0.09),
    ], white, 5200, 0.022, 5)
    puff.name = 'mallow'
    soften(puff, 60)
    ship('ow-mallow', [puff], ((18, 10),))
    bpy.data.objects.remove(puff)
    # 枝：先は 2 つに割れ、皮をむいてある
    rng = np.random.default_rng(4)
    line = [Vector((0.05 * math.sin(k * 0.9) * min(1, k / 3), 0.04 * math.sin(k * 1.3 + 1) * min(1, k / 3), -0.02 - 0.42 * k)) for k in range(16)]
    twig = pipe('twig', line, [0.036 + 0.0035 * k + 0.006 * rng.uniform(-1, 1) for k in range(16)], stick, 9, wobble=0.10)
    knots = [log('knot', line[k], line[k] + Vector((0.10 * s, -0.05, 0.10)), 0.030, stick, 7, 0.7) for k, s in ((4, 1), (8, -1))]
    one = gather('twig', [twig, *knots])['']
    soften(one, 50)
    unwrap(one, 0.004)
    bake(one, 256, shade=0.6, far=0.2)
    ship('ow-twig', [one], ((18, 10),))


def isle():
    """旅人が座っている、宙に浮いた岩。上は平らで砂がたまり、下は割れて細くなる。星ごとの色は、サイトの側で掛ける"""
    stone, dust = flat('stone', (0.44, 0.40, 0.42), 0.8), flat('dust', (0.62, 0.56, 0.50), 0.5)
    parts = [rock('isle', stone, (1, 1, 1), seed=11, fine=5, cuts=17, soft=0.04, rough=0.055, layers=0.018)]
    at = points(parts[0])
    low = np.clip(-at[:, 2], 0, 1)
    wide = 2.1 * (1 - 0.62 * low ** 1.25)
    at[:, 0] *= wide
    at[:, 1] *= wide * 0.86
    # 上は、ほぼ平らにつぶす
    at[:, 2] = np.where(at[:, 2] > 0, 0.16 * at[:, 2] / 0.9, at[:, 2] * 1.75) - 0.12
    at[:, 2] += 0.05 * np.sin(at[:, 0] * 2.1 + 1) * np.cos(at[:, 1] * 2.4) * (at[:, 2] > -0.2)
    parts[0].data.vertices.foreach_set('co', at.ravel())
    parts[0].data.update()
    thin(parts[0], 3000)
    parts[0].data.materials.append(dust)
    parts[0].data.polygons.foreach_set('material_index', np.array([one.normal.z > 0.80 and one.center.z > -0.25 for one in parts[0].data.polygons], np.int32))
    for k, (x, y, z, s) in enumerate(((1.55, 0.60, 0.0, 0.16), (1.30, 0.95, 0.02, 0.10), (-0.55, 1.15, 0.0, 0.20), (1.62, -0.55, -0.02, 0.09), (-0.20, -1.35, -0.03, 0.12))):
        pebble = rock('pebble', stone, (s * 1.2, s, s * 0.85), seed=20 + k, fine=3, cuts=11, soft=0.03, rough=0.03)
        pebble.matrix_world = Matrix.Translation((x, y, z + s * 0.3)) @ Matrix.Rotation(k * 1.3, 4, 'Z')
        parts.append(pebble)
    finish('isle', parts, ((20, 16), (200, 24)))


MODELS = {one.__name__: one for one in (whistle, drums, banjo, flute, harmonica, piano, mallow, isle)}
if __name__ == '__main__':
    for name in arguments() or MODELS:
        start()
        MODELS[name]()
