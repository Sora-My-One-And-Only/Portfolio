"""
Cyberpunk 2077 の世界の彩蛋：訪れた人にだけ見える、サングラスの兔のロッカー（切り抜きの絵）。
片腕が銀の義手、黒いタンクトップに、よれた革のズボン。ページの板の縁に腰かけるので、尻の高さを z = 0 に置く。

使い方: blender -b --factory-startup -P scripts/scenes/make_rocker.py -- <書き出し先> sit-away sit-look squat-away squat-look
できたら: python scripts/make-cyber-eggs.py
"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).parent))
from kit import arguments, lamp, shoot, slab, start  # noqa: E402
from cloth import capsule, thin, union  # noqa: E402
from craft import QUICK, Skin, gather, pipe, plain, ready  # noqa: E402

SIDES = (-1, 1)
FONT = 'C:/Windows/Fonts/YuGothB.ttc'


def fur(name='fur', colour=(0.60, 0.585, 0.57)):
    """使い古したぬいぐるみの、短い毛"""
    s = Skin(name, colour, 0.92)
    s.tint(0.12)
    s.paint((0.40, 0.375, 0.36), s.ramp(s.noise(3.0, 5), 0.50, 0.72, 0.0, 0.55))
    s.raise_(s.noise(95, 3, 0.4), 0.0045)
    return s.done()


def leather():
    s = Skin('leather', (0.016, 0.015, 0.017), 0.34)
    s.paint((0.060, 0.056, 0.058), s.ramp(s.noise(9, 7, 0.6), 0.55, 0.75, 0.0, 0.7))
    s.raise_(s.noise(26, 6, 0.8), 0.006)
    return s.done()


def cotton():
    s = Skin('cotton', (0.020, 0.020, 0.023), 0.88)
    s.raise_(s.noise(7, 4, 1.2), 0.016)
    s.raise_(s.noise(210, 2), 0.0012)
    return s.done()


def chrome():
    s = Skin('chrome', (0.60, 0.62, 0.65), 0.18, 1.0)
    s.dull(0.42, s.ramp(s.noise(34, 6, 0.6), 0.5, 0.74, 0.0, 0.8))
    s.paint((0.24, 0.25, 0.27), s.ramp(s.noise(8, 7), 0.58, 0.72, 0.0, 0.6))
    return s.done()


def lump(name, parts, mat, faces=9000, voxel=0.013, smooth=3):
    """いくつもの丸い形を、なめらかな 1 つの塊にする"""
    one = union(parts, voxel, smooth)
    thin(one, faces)
    one.name = name
    one.data.materials.clear()
    one.data.materials.append(mat)
    one.data.polygons.foreach_set('material_index', np.zeros(len(one.data.polygons), np.int32))
    one.data.polygons.foreach_set('use_smooth', np.ones(len(one.data.polygons), bool))
    return one


def hoop(name, at, way, radius, thick, mat, sides=8, parts=40, flat=1.0):
    """way を向いた輪。flat は、奥行きの割合（帯や腰のベルトに使う）"""
    at, way = Vector(at), Vector(way).normalized()
    side = Vector((1, 0, 0)) - way * way.x
    side = side.normalized() if side.length > 0.2 else way.orthogonal().normalized()
    up = way.cross(side)
    return pipe(name, [tuple(at + side * math.cos(math.tau * k / parts) * radius + up * math.sin(math.tau * k / parts) * radius * flat) for k in range(parts)], thick, mat, sides, closed=True)


def ball(name, at, r, mat, flat=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=r, location=at, scale=flat)
    one = bpy.context.object
    one.name = name
    one.data.materials.append(mat)
    bpy.ops.object.shade_smooth()
    return one


def lens(at, turn, w, h, mat, frame):
    """ティアドロップの色めがねの片方。w と h は半分の幅と高さ。turn は、顔の向きへ回す行列"""
    outline = []
    for i in range(40):
        a = i / 40 * math.tau
        x, y = math.cos(a), math.sin(a)
        # 上は平ら、下の内側へ垂れる
        outline.append(Vector((w * math.copysign(abs(x) ** 0.86, x) + 0.018 * (y < 0) * y, 0, h * (y * 0.82 if y > 0 else y * 1.12))))
    verts, faces = [], []
    for depth, scale in ((0.0, 1.0), (-0.020, 0.72), (-0.026, 0.0)):
        verts += [turn @ (p * scale + Vector((0, depth, 0))) + at for p in outline]
    n = len(outline)
    for ring in (0, 1):
        faces += [(ring * n + i, ring * n + (i + 1) % n, (ring + 1) * n + (i + 1) % n, (ring + 1) * n + i) for i in range(n)]
    data = bpy.data.meshes.new('lens')
    data.from_pydata([tuple(v) for v in verts], [], faces)
    data.materials.append(mat)
    glass = bpy.data.objects.new('lens', data)
    bpy.context.scene.collection.objects.link(glass)
    data.polygons.foreach_set('use_smooth', np.ones(len(faces), bool))
    rim = pipe('rim', [tuple(turn @ p + at) for p in outline], 0.0085, frame, 8, closed=True)
    return [glass, rim]


def head(mats, ears, tilt, low):
    """頭。low は、色めがねを鼻先まで下ろして、ボタンの目をのぞかせるか"""
    mid = np.array((0, -0.05, 1.23))
    parts = [capsule(mid - (0.07, 0, 0), mid + (0.07, 0, 0), 0.36, 0.36, (1, 0.93)), capsule((0, -0.28, 1.11), (0, -0.345, 1.10), 0.165, 0.132)]
    # 額に落ちる、無造作な前髪
    parts += [capsule((0.04 * s, -0.24, 1.545), (0.11 * s + 0.02, -0.385, 1.45), 0.060, 0.022, (1, 0.7)) for s in (-1.4, 0.1, 1.3)]
    made, linings = [], []
    for line in ears:
        line = np.array(line, float)
        for a, b, ra, rb in zip(line, line[1:], (0.118, 0.128), (0.128, 0.072)):
            parts.append(capsule(a, b, ra, rb, (1, 0.50)))
        linings.append(pipe('lining', [tuple(p + (0, -0.050, 0)) for p in (line[0] * 0.6 + line[1] * 0.4, line[1], line[1] * 0.3 + line[-1] * 0.7)], [0.046, 0.066, 0.030], mats['pink'], 12))
    made += [lump('head', parts, mats['fur'], 16000, 0.011), *linings]
    for s in SIDES:
        at, way = Vector((s * 0.160, -0.372, 1.255)), Vector((s * 0.30, -1, 0.08)).normalized()
        turn = way.to_track_quat('Z', 'Y')
        bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=0.074, depth=0.045, location=at, rotation=turn.to_euler())
        eye = bpy.context.object
        eye.data.materials.append(mats['dark'])
        made.append(eye)
        for t in SIDES:
            made.append(pipe('cross', [tuple(at + turn @ Vector((0.040 * t, -0.040, 0.028))), tuple(at + turn @ Vector((-0.040 * t, 0.040, 0.028)))], 0.012, mats['thread'], 8))
    made.append(ball('nose', (0, -0.468, 1.165), 0.040, mats['pink'], (1.15, 0.7, 0.8)))
    # 片方の口の端だけを上げた口
    made.append(pipe('mouth', [(-0.075, -0.440, 1.055), (-0.02, -0.468, 1.040), (0.05, -0.462, 1.052), (0.098, -0.420, 1.090)], [0.006, 0.009, 0.009, 0.005], mats['dark'], 8))
    # 口の端にくわえた、細いにんじん
    made.append(pipe('carrot', [(0.070, -0.452, 1.066), (0.150, -0.530, 1.052), (0.232, -0.600, 1.026)], [0.017, 0.022, 0.026], mats['carrot'], 12))
    made += [pipe('leaf', [(0.232, -0.600, 1.026), (0.268 + 0.012 * k, -0.628 + 0.02 * abs(k), 1.016 + 0.022 * k), (0.300 + 0.006 * k, -0.650, 1.018 + 0.042 * k)], [0.007, 0.009, 0.004], mats['leaf'], 6) for k in (-1, 0, 1)]
    # 色めがね
    drop, out, nod = (0.115, 0.045, 0.30) if low else (0.0, 0.0, 0.06)
    for s in SIDES:
        turn = (Matrix.Rotation(s * 0.24, 3, 'Z') @ Matrix.Rotation(nod, 3, 'X'))
        made += lens(Vector((s * 0.158, -0.442 - out, 1.262 - drop)), turn, 0.118, 0.098, mats['glass'], mats['steel'])
        made.append(pipe('temple', [(s * 0.268, -0.405 - out, 1.300 - drop), (s * 0.345, -0.25, 1.315 - drop * 0.7), (s * 0.385, -0.03, 1.330 - drop * 0.3)], 0.0075, mats['steel'], 8))
    for z in (0.050, 0.018):
        made.append(pipe('bridge', [(-0.055, -0.468 - out, 1.262 - drop + z), (0, -0.487 - out, 1.268 - drop + z), (0.055, -0.468 - out, 1.262 - drop + z)], 0.007, mats['steel'], 8))
    # 耳の輪
    root, tip = np.array(ears[1][0], float), np.array(ears[1][1], float)
    for k in (0.45, 0.66):
        at = root + (tip - root) * k
        made.append(hoop('ring', tuple(at + (0.112, -0.01, 0)), (0.35, 1, 0.1), 0.034, 0.0075, mats['steel'], 8, 24))
    pivot = Vector((0, 0, 0.95))
    turn = Matrix.Translation(pivot) @ Matrix.Rotation(math.radians(tilt[2]), 4, 'Z') @ Matrix.Rotation(math.radians(tilt[1]), 4, 'Y') @ Matrix.Rotation(math.radians(tilt[0]), 4, 'X') @ Matrix.Translation(-pivot)
    for one in made:
        one.matrix_world = turn @ one.matrix_world
    return made


UP = [[(-0.15, 0.03, 1.48), (-0.24, 0.09, 1.80), (-0.30, 0.16, 2.12)], [(0.15, 0.03, 1.48), (0.27, 0.06, 1.80), (0.52, 0.02, 1.76)]]


def arm(shoulder, elbow, hand, mats, made):
    """銀の義手。肩・ひじ・手首の継ぎ目に、暗いすき間と赤い光を入れる"""
    shoulder, elbow, hand = Vector(shoulder), Vector(elbow), Vector(hand)
    made.append(ball('shoulder', shoulder, 0.145, mats['chrome'], (1, 1, 0.95)))
    for a, b, ra, rb in ((shoulder, elbow, 0.108, 0.092), (elbow, hand, 0.096, 0.080)):
        long, way = (b - a).length, (b - a).normalized()
        cuts = (0.16, 0.44, 0.50, 0.90) if ra > 0.1 else (0.14, 0.52, 0.57, 0.92)
        for u, v in (cuts[:2], cuts[2:]):
            p, q = a + way * long * u, a + way * long * v
            made.append(lump('plate', [capsule(p, q, ra + (rb - ra) * u, ra + (rb - ra) * v)], mats['chrome'], 3000, 0.008, 2))
        made.append(pipe('core', [tuple(a), tuple(b)], min(ra, rb) * 0.74, mats['joint'], 20))
        made.append(hoop('light', tuple(a + way * long * (cuts[1] + cuts[2]) / 2), way, rb * 0.93, 0.0085, mats['red'], 8, 40))
    made.append(ball('elbow', elbow, 0.093, mats['joint']))
    way = (hand - elbow).normalized()
    made.append(ball('wrist', hand - way * 0.02, 0.072, mats['joint']))
    return way


def paw(at, way, side, mat, made, joint=None, curl=0.4):
    """丸い指が 3 本の手"""
    at, way = Vector(at), Vector(way).normalized()
    across = way.cross(Vector((0, 0, 1)))
    across = across.normalized() if across.length > 0.1 else Vector((1, 0, 0))
    down = way.cross(across).normalized()
    down = down if down.z < 0 else -down
    parts = [capsule(tuple(at), tuple(at + way * 0.055), 0.088, 0.086, (1, 0.8))]
    for k in (-1, 0, 1):
        base = at + way * 0.075 + across * 0.052 * k
        mid = base + way * 0.065 + down * 0.03 * curl
        parts += [capsule(tuple(base), tuple(mid), 0.040, 0.038), capsule(tuple(mid), tuple(mid + way * 0.045 * (1 - curl) + down * 0.075 * curl), 0.038, 0.032)]
    thumb = at + way * 0.02 + across * 0.080 * side
    parts.append(capsule(tuple(thumb), tuple(thumb + way * 0.070 + across * 0.022 * side + down * 0.02), 0.037, 0.030))
    made.append(lump('paw', parts, mat, 4000, 0.008))


def boot(ankle, heel, toe, mats, made):
    """留め金の付いた、重い靴。足首・かかと・つま先の場所"""
    ankle, heel, toe = (Vector(v) for v in (ankle, heel, toe))
    way = (toe - heel).normalized()
    down = (heel - ankle).normalized()
    made.append(lump('boot', [capsule(tuple(ankle), tuple(heel), 0.132, 0.120), capsule(tuple(heel), tuple(toe), 0.120, 0.112, (1.08, 0.86))], mats['leather'], 7000, 0.010))
    sole = [capsule(tuple(heel + down * 0.085 - way * 0.03), tuple(toe + down * 0.075 + way * 0.02), 0.110, 0.108, (1.12, 0.42))]
    made.append(lump('sole', sole, mats['rubber'], 3000, 0.010))
    for k in (0.15, 0.62):
        at = ankle.lerp(heel, k)
        made.append(hoop('strap', tuple(at), tuple(down), 0.131, 0.014, mats['leather'], 8, 36))
        made.append(hoop('buckle', tuple(at + way * 0.136), tuple(way), 0.024, 0.006, mats['steel'], 6, 16))


def shirt(mats, hip, chest, made):
    hip, chest = np.array(hip, float), np.array(chest, float)
    body = lump('shirt', [capsule(tuple(hip + (0, 0, 0.02)), tuple(chest), 0.298, 0.262, (1, 0.86)), *(capsule(tuple(chest + (s * 0.12, -0.05, 0.10)), tuple(chest + (s * 0.135, 0.09, 0.14)), 0.085, 0.080) for s in SIDES)], mats['cotton'], 16000, 0.012)
    made.append(body)
    bare = lump('chest', [capsule(tuple(chest + (-0.06, 0, 0.05)), tuple(chest + (0.06, 0, 0.05)), 0.222, 0.222, (1, 0.90)), capsule(tuple(chest + (0, 0, 0.1)), tuple(chest + (0, -0.03, 0.27)), 0.15, 0.16)], mats['fur'], 9000, 0.012)
    made.append(bare)
    # 胸の、かすれた赤い「兎」
    bpy.ops.object.text_add(rotation=(math.radians(90), 0, 0))
    text = bpy.context.object
    text.data.body, text.data.size, text.data.align_x, text.data.align_y = '兎', 0.36, 'CENTER', 'CENTER'
    text.data.font = bpy.data.fonts.load(FONT)
    text.data.extrude = 0
    bpy.ops.object.convert(target='MESH')
    text = bpy.context.object
    lean = math.atan2(chest[1] - hip[1], chest[2] - hip[2])
    text.matrix_world = Matrix.Translation(tuple(hip * 0.42 + chest * 0.58 + (0.0, -0.5, 0))) @ Matrix.Rotation(-lean, 4, 'X') @ text.matrix_world
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.subdivide(number_cuts=6)
    bpy.ops.object.mode_set(mode='OBJECT')
    wrap = text.modifiers.new('wrap', 'SHRINKWRAP')
    wrap.target, wrap.wrap_method, wrap.use_project_y, wrap.use_positive_direction, wrap.use_negative_direction, wrap.offset = body, 'PROJECT', False, True, True, 0.004
    wrap.use_project_z = True
    text.data.materials.append(mats['print'])
    made.append(text)
    # 認識票
    neck = Vector(tuple(chest)) + Vector((0, -0.02, 0.20))
    line = [neck + Vector((math.cos(a) * 0.185, math.sin(a) * 0.175 - 0.02, -0.10 * max(0.0, -math.sin(a)) ** 1.2)) for a in np.linspace(0, math.tau, 40, endpoint=False)]
    made.append(pipe('chain', [tuple(p) for p in line], 0.0075, mats['steel'], 6, closed=True))
    low = min(line, key=lambda p: p.y)
    for k, s in enumerate(SIDES):
        tag = slab('tag', (-0.026, -0.004, -0.092), (0.026, 0.004, 0), mats['steel'], 0.004)
        tag.matrix_world = Matrix.Translation(low + Vector((0.012 * s, -0.012 - 0.008 * k, -0.006))) @ Matrix.Rotation(0.16 * s, 4, 'Y') @ Matrix.Rotation(-0.10, 4, 'X')
        made.append(tag)


def materials():
    dark = plain('dark', (0.012, 0.012, 0.014), 0.25)
    return dict(fur=fur(), leather=leather(), cotton=cotton(), chrome=chrome(), dark=dark, joint=plain('joint', (0.030, 0.031, 0.035), 0.42, 0.6), steel=plain('steel', (0.72, 0.70, 0.66), 0.22, 1.0),
                pink=plain('pink', (0.36, 0.155, 0.15), 0.7), thread=plain('thread', (0.70, 0.66, 0.60), 0.8), rubber=plain('rubber', (0.022, 0.021, 0.021), 0.7), glass=plain('glass', (0.010, 0.011, 0.014), 0.05, 0.2, clear=1.0),
                carrot=plain('carrot', (0.78, 0.20, 0.025), 0.5), leaf=plain('leaf', (0.10, 0.26, 0.05), 0.6),
                red=plain('red', (1.0, 0.05, 0.03), 0.4, glow=(1.0, 0.06, 0.04)), print=plain('print', (0.62, 0.030, 0.030), 0.75))


def sit(look):
    """板の縁に腰かけ、片足を垂らし、もう片足は立てて、ひじをのせる"""
    m, made = materials(), []
    hip, chest = (0, 0.07, 0.27), (-0.015, 0.155, 0.75)
    shirt(m, hip, chest, made)
    legs = [capsule((-0.10, 0.04, 0.20), (0.10, 0.04, 0.20), 0.225, 0.225, (1, 0.95)),
            capsule((-0.15, -0.02, 0.175), (-0.215, -0.47, 0.165), 0.172, 0.140), capsule((-0.215, -0.47, 0.165), (-0.225, -0.50, -0.27), 0.140, 0.118),
            capsule((0.15, -0.02, 0.21), (0.27, -0.33, 0.60), 0.172, 0.138), capsule((0.27, -0.33, 0.60), (0.285, -0.40, 0.23), 0.138, 0.120)]
    made.append(lump('trousers', legs, m['leather'], 20000, 0.012, 3))
    made.append(hoop('belt', (0, 0.05, 0.405), (0, -0.05, 1), 0.292, 0.022, m['leather'], 8, 60, flat=0.88))
    boot((-0.225, -0.50, -0.27), (-0.225, -0.515, -0.43), (-0.255, -0.72, -0.475), m, made)
    boot((0.285, -0.405, 0.22), (0.285, -0.40, 0.115), (0.315, -0.62, 0.100), m, made)
    # 右腕：立てたひざに投げ出す
    made.append(lump('sleeve', [capsule((0.235, 0.13, 0.80), (0.455, -0.07, 0.66), 0.105, 0.092), capsule((0.455, -0.07, 0.66), (0.345, -0.42, 0.735), 0.092, 0.080)], m['fur'], 8000, 0.011))
    paw((0.340, -0.435, 0.735), (-0.24, -0.85, -0.42), -1, m['fur'], made, curl=0.75)
    made.append(hoop('band', (0.367, -0.35, 0.722), (-0.3, -0.95, 0.2), 0.090, 0.017, m['leather'], 8, 36))
    # 左腕：うしろについた義手
    way = arm((-0.262, 0.165, 0.80), (-0.475, 0.31, 0.46), (-0.445, 0.30, 0.13), m, made)
    paw((-0.445, 0.300, 0.105), (-0.25, -0.85, -0.42), 1, m['chrome'], made, curl=0.15)
    face = head(m, UP, (3, 4, 14) if look else (-9, -7, -32), look)
    for one in face:
        one.matrix_world = Matrix.Translation((-0.01, 0.17, -0.02)) @ one.matrix_world
    return made + face


def squat(look):
    """縁にしゃがみ、ひざに両ひじをのせて、手を垂らす"""
    m, made = materials(), []
    hip, chest = (0, 0.16, 0.36), (0, -0.015, 0.80)
    shirt(m, hip, chest, made)
    legs = [capsule((-0.10, 0.16, 0.30), (0.10, 0.16, 0.30), 0.225, 0.225, (1, 0.95))]
    for s in SIDES:
        legs += [capsule((s * 0.15, 0.10, 0.31), (s * 0.385, -0.27, 0.50), 0.172, 0.138), capsule((s * 0.385, -0.27, 0.50), (s * 0.315, -0.07, 0.17), 0.138, 0.120)]
    made.append(lump('trousers', legs, m['leather'], 22000, 0.012, 3))
    made.append(hoop('belt', (0, 0.115, 0.49), (0, -0.37, 1), 0.292, 0.022, m['leather'], 8, 60, flat=0.88))
    for s in SIDES:
        boot((s * 0.315, -0.075, 0.20), (s * 0.315, -0.10, 0.115), (s * 0.375, -0.325, 0.100), m, made)
    made.append(lump('sleeve', [capsule((0.235, -0.02, 0.86), (0.420, -0.330, 0.655), 0.105, 0.092), capsule((0.420, -0.330, 0.655), (0.225, -0.585, 0.560), 0.092, 0.080)], m['fur'], 8000, 0.011))
    paw((0.215, -0.600, 0.555), (-0.35, -0.55, -0.78), -1, m['fur'], made, curl=0.55)
    made.append(hoop('band', (0.262, -0.535, 0.578), (-0.62, -0.75, -0.3), 0.090, 0.017, m['leather'], 8, 36))
    way = arm((-0.262, -0.02, 0.87), (-0.420, -0.330, 0.665), (-0.215, -0.575, 0.560), m, made)
    paw((-0.200, -0.592, 0.550), (0.30, -0.55, -0.78), 1, m['chrome'], made, curl=0.55)
    face = head(m, UP, (4, -5, -10) if look else (-4, 6, 34), look)
    for one in face:
        one.matrix_world = Matrix.Translation((0, -0.085, 0.045)) @ one.matrix_world
    return made + face


def light():
    """左から夜の街の青、右のうしろから看板の赤。正面は、読める明るさにだけ起こす"""
    world = bpy.data.worlds.new('night')
    bpy.context.scene.world = world
    world.use_nodes = True
    world.node_tree.nodes['Background'].inputs[0].default_value = (0.30, 0.36, 0.44, 1)
    world.node_tree.nodes['Background'].inputs[1].default_value = 0.35
    lamp('AREA', 190, (0.86, 0.95, 1.0), (-1.9, -3.4, 3.2), (0, 0, 0.7), 1.6)
    lamp('AREA', 260, (0.10, 0.85, 1.0), (-2.6, 1.6, 1.6), (0, 0, 0.8), 1.0)
    lamp('AREA', 300, (1.0, 0.10, 0.22), (2.6, 1.5, 1.9), (0, 0, 0.8), 1.0)
    lamp('AREA', 60, (1.0, 0.80, 0.25), (1.6, -2.6, -0.8), (0, 0, 0.4), 1.4)


POSES = {'sit': sit, 'squat': squat}

if __name__ == '__main__':
    out, *names = arguments()
    out = Path(out).resolve()
    for name in names:
        pose, state = name.split('-')
        start()
        gather('rocker', POSES[pose](state == 'look'))
        light()
        ready()
        where, aim = Vector((1.15, -7.0, 1.75)), Vector((0.02, -0.12, 0.72))
        turn = (aim - where).to_track_quat('-Z', 'Y').to_euler()
        size = (380, 500) if QUICK else (760, 1000)
        shoot(str(Path(out) / f'rocker-{name}.png'), size, where, [math.degrees(a) for a in turn], lens=76, exposure=0.35, samples=24 if QUICK else 128)
