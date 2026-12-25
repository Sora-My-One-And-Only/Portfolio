"""
バイオハザード RE:4 の世界で、かばんと武器商人の台に置く持ち物を、はじめから自分で作る：拳銃・小銃・ナイフ・閃光弾・散弾の箱・救急箱・アタッシュケース。
どれも、横から見た形で組み、最後に寝かせる（上から見ると、横向きに見える）。長さは m、原点は、寝かせた物の真ん中の底。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_arms.py -- [名前 …]
できたら: node scripts/pack-models.mjs rescue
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
from craft import Skin, craft, painted, pipe, plain, timber, torus  # noqa: E402
from make_lab import place, plate as raw_plate  # noqa: E402

TAU = math.tau


# ---- 組み立ての道具 ----

def plate(name, outline, deep, mat, round_=0.004):
    """平らな輪郭（x・z）を、手前（-y）へ厚くした板。借りている関数は面が内側を向くので、外へ向け直す（内向きだと、汚れの計算が、面全体をすき間とみなす）"""
    made = raw_plate(name, outline, deep, mat, round_)
    made.data.flip_normals()
    return made


def cut(obj, *cutters):
    """obj から、cutters の形をくり抜く"""
    for i, one in enumerate(cutters):
        hole = obj.modifiers.new(f'cut{i}', 'BOOLEAN')
        hole.operation, hole.object, hole.solver = 'DIFFERENCE', one, 'EXACT'
        one.hide_render = one.hide_viewport = True
    return obj


def strip(name, points, wide, deep, mat, round_=0.0008, y=None):
    """線（x・z）に沿った、幅のある板。用心金・引き金・てこ・ばね"""
    p = [Vector((x, z)) for x, z in points]
    n = len(p)
    wide = [wide] * n if not hasattr(wide, '__len__') else wide
    left, right = [], []
    for i in range(n):
        d = (p[min(n - 1, i + 1)] - p[max(0, i - 1)]).normalized()
        off = Vector((-d.y, d.x)) * wide[i] / 2
        left.append(tuple(p[i] + off))
        right.append(tuple(p[i] - off))
    made = plate(name, left + right[::-1], deep, mat, round_)
    made.location.y = deep / 2 if y is None else y
    return made


def curve(points, parts=6):
    """点の列を通る、なめらかな線"""
    p = [np.array(q, float) for q in points]
    p = [2 * p[0] - p[1], *p, 2 * p[-1] - p[-2]]
    out = []
    for i in range(1, len(p) - 2):
        for k in range(parts):
            t = k / parts
            a, b, c, d = p[i - 1:i + 3]
            out.append(tuple(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return out + [tuple(p[-2])]


def rod(name, radius, x0, x1, z, mat, y=0.0, sides=28, soft=0.0008, bore=0.0):
    """横（x）に寝かせた棒。bore は、x0 の側から見える穴の半径"""
    inner = [(bore, x0 + 0.02), (bore, x0)] if bore else [(0, x0)]
    made = lathe(name, [*inner, (radius - soft, x0), (radius, x0 + soft), (radius, x1 - soft), (radius - soft, x1), (0, x1)], mat, sides)
    made.matrix_world = Matrix.Translation((0, y, z)) @ Matrix.Rotation(math.pi / 2, 4, 'Y') @ made.matrix_world
    return made


def turned(name, profile, z, mat, y=0.0, sides=28):
    """横（x）を軸に回した形。profile は（半径, x）"""
    made = lathe(name, profile, mat, sides)
    made.matrix_world = Matrix.Translation((0, y, z)) @ Matrix.Rotation(math.pi / 2, 4, 'Y') @ made.matrix_world
    return made


def screw(x, z, y, mat, radius=0.0032, turn=30):
    """頭に溝の入ったねじ。y は、頭の出る面（手前が -）"""
    head = lathe('screw', [(0, 0.001), (radius * 0.86, 0.001), (radius, 0.0004), (radius, -0.001)], mat, 18)
    head.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    slot = slab('slot', (-radius * 1.2, -radius * 0.17, 0.0002), (radius * 1.2, radius * 0.17, 0.01), mat, 0)
    slot.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.pi / 2, 4, 'X') @ Matrix.Rotation(math.radians(turn), 4, 'Z')
    return cut(head, slot)


def words(text, size, at, mat, turn=(90, 0, 0), deep=0.0004, wide=1.0):
    """文字の形。at は、真ん中の場所"""
    data = bpy.data.curves.new('words', 'FONT')
    data.body, data.size, data.extrude, data.align_x, data.align_y, data.resolution_u = text, size, deep, 'CENTER', 'CENTER', 3
    holder = bpy.data.objects.new('words', data)
    bpy.context.scene.collection.objects.link(holder)
    made = bpy.data.meshes.new_from_object(holder.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(holder)
    made.materials.clear()
    made.materials.append(mat)
    one = bpy.data.objects.new('words', made)
    bpy.context.scene.collection.objects.link(one)
    one.matrix_world = Matrix.Scale(wide, 4, (1, 0, 0))
    return place(one, at, turn)


def wrapped(obj, radius):
    """筒（軸は z、手前が -y）の面に沿って、平らな物を巻く"""
    m, back = obj.matrix_world.copy(), obj.matrix_world.inverted()
    for v in obj.data.vertices:
        p = m @ v.co
        a, r = p.x / radius, -p.y
        v.co = back @ Vector((math.sin(a) * r, -math.cos(a) * r, p.z))
    return obj


def rabbit(at, size, mats, turn=(90, 0, 0), deep=0.0006):
    """兔のしるし：片方の耳は立ち、片方は垂れる。目は、ボタンの ×。mats は、顔と目の質感"""
    parts = []
    oval = lambda rx, rz, x, z, a: [(x + math.cos(t) * rx * math.cos(a) - math.sin(t) * rz * math.sin(a), z + math.cos(t) * rx * math.sin(a) + math.sin(t) * rz * math.cos(a)) for t in np.linspace(0, TAU, 25)[:-1]]
    for outline in (oval(0.36, 0.29, 0, -0.12, 0), oval(0.105, 0.31, 0.20, 0.34, -0.28), oval(0.105, 0.28, -0.40, 0.08, -0.55)):
        parts.append(plate('mark', [(x * size, z * size) for x, z in outline], deep, mats[0], 0))
    for x in (-0.15, 0.15):
        for a in (45, -45):
            c, s = math.cos(math.radians(a)), math.sin(math.radians(a))
            box = [(-0.075, -0.018), (0.075, -0.018), (0.075, 0.018), (-0.075, 0.018)]
            one = plate('eye', [((x + u * c - v * s) * size, (-0.11 + u * s + v * c) * size) for u, v in box], deep * 0.7, mats[1], 0)
            one.location.y = -deep
            parts.append(one)
    flat = Matrix.Translation(at) @ Matrix.Rotation(math.radians(turn[2]), 4, 'Z') @ Matrix.Rotation(math.radians(turn[0] - 90), 4, 'X')
    for one in parts:
        one.matrix_world = flat @ one.matrix_world
    return parts


def lying(make):
    """横から見た形で組んだ物を、寝かせる（手前の面が、上を向く）。底を 0 に合わせる"""
    def done():
        before = set(bpy.data.objects)
        make()
        turn = Matrix.Rotation(-math.pi / 2, 4, 'X')
        made = [one for one in bpy.data.objects if one not in before]
        for one in made:
            one.matrix_world = turn @ one.matrix_world
        bpy.context.view_layer.update()
        low = min((one.matrix_world @ Vector(c)).z for one in made if not one.hide_render for c in one.bound_box)
        for one in made:
            one.matrix_world = Matrix.Translation((0, 0, -low)) @ one.matrix_world
    return done


# ---- 質感 ----

def blued(name='blued'):
    """青黒く焼いた鋼。角は、地の鉄が出る"""
    return painted(name, (0.036, 0.040, 0.050), 0.30, 0.85, under=(0.46, 0.46, 0.47), under_metal=0.95, radius=0.0011, amount=0.85, dirty=0.55, reach=0.006, vary=0.06, scale=9, mottle=0.22)


def nickel(name='nickel'):
    return painted(name, (0.50, 0.49, 0.47), 0.27, 0.95, under=(0.78, 0.77, 0.75), under_metal=1.0, radius=0.0012, amount=0.6, dirt=(0.045, 0.04, 0.035), dirty=0.9, reach=0.006, vary=0.03, scale=9, mottle=0.10)


def brass(name='brass', dirty=0.9):
    return painted(name, (0.50, 0.31, 0.10), 0.32, 0.95, under=(0.80, 0.58, 0.26), under_metal=1.0, radius=0.0014, amount=0.6, dirt=(0.05, 0.035, 0.02), dirty=dirty, reach=0.006, vary=0.04, scale=8, mottle=0.25)


def rim(name='rim'):
    """かばんの縁の、古びてくすんだ真鍮"""
    return painted(name, (0.21, 0.135, 0.055), 0.52, 0.85, under=(0.46, 0.33, 0.15), under_metal=0.95, radius=0.0014, amount=0.7, dirt=(0.035, 0.026, 0.016), dirty=0.9, reach=0.008, vary=0.03, scale=7, mottle=0.35)


def dark(name='dark'):
    return painted(name, (0.010, 0.010, 0.011), 0.7, 0.2, amount=0.1, dirty=0.2, reach=0.004, scale=8)


def walnut(name='walnut', red=1.0):
    return timber(name, (0.115 * red, 0.054, 0.028), (0.034, 0.014, 0.008), (0.24, 0.130, 0.070), grey=0.08, vary=0.08, scale=7)


def checked(name='checked', step=0.0026):
    """ひし形の刻みを入れた木。溝は暗く、山はすり減って明るい"""
    s = Skin(name, (0.105, 0.048, 0.024), 0.5)
    cut_ = s.add('ShaderNodeSeparateXYZ', {0: s.spot})
    x, z = cut_, cut_.node.outputs[2]
    lines = [s.math('PINGPONG', s.math('ADD', s.math('MULTIPLY', x, k / step), s.math('MULTIPLY', z, 0.78 / step)), 0.5) for k in (0.62, -0.62)]
    peak = s.math('MULTIPLY', s.math('MINIMUM', *lines), 2.0)
    s.raise_(s.ramp(peak, 0.0, 0.7), 0.0006).paint((0.022, 0.010, 0.006), s.ramp(peak, 0.42, 0.10)).paint((0.25, 0.135, 0.072), s.math('MULTIPLY', s.ramp(peak, 0.72, 0.95), s.ramp(s.noise(90, 5), 0.35, 0.65)))
    return s.done()


def leather(name='leather', colour=(0.105, 0.044, 0.021), grain=420):
    s = Skin(name, colour, 0.52)
    pores = s.cells(grain, 'F1')
    s.paint(tuple(c * 0.45 for c in colour), s.ramp(s.noise(22, 6), 0.45, 0.75)).paint(tuple(c * 2.0 for c in colour), s.ramp(s.noise(9, 5, 0.6), 0.58, 0.80, 0, 0.7))
    s.raise_(pores, 0.00022).raise_(s.noise(60, 5), 0.0006)
    s.worn(tuple(min(1, c * 3.4) for c in colour), 0.004, 0.9, 0.62, grain=70).grime((0.016, 0.010, 0.007), 0.018, 0.85, 40)
    return s.tint(0.05).done()


# ---- 持ち物 ----

def pistol():
    """二色の自動拳銃：銀の遊底と黒い枠、木の握り"""
    steel, frame, wood, black, gold = nickel(), blued(), walnut(), dark(), brass()
    slide = plate('slide', [(-0.108, 0.1030), (0.086, 0.1030), (0.088, 0.1075), (0.085, 0.1300), (0.081, 0.1345), (-0.103, 0.1345), (-0.108, 0.1290)], 0.0236, steel, 0)
    slide.location.y = 0.0118
    bevel(slide, 0.0028, 4)
    port = slab('port', (-0.030, -0.03, 0.1185), (0.016, 0.004, 0.15), black, 0)
    lane = slab('lane', (-0.12, -0.03, 0.1015), (-0.052, -0.0102, 0.1115), black, 0)
    grooves = [slab('groove', (0.0505 + i * 0.0042, -0.03, 0.1075), (0.0523 + i * 0.0042, -0.0110, 0.1315), black, 0) for i in range(8)]
    for g in grooves:
        g.rotation_euler.y = math.radians(-7)
        g.location = Vector((0.0, 0, 0.0)) + Vector((0.0147, 0, 0.0063))
    cut(slide, port, lane, *grooves)
    rod('barrel', 0.0086, -0.029, 0.015, 0.1222, steel)
    rod('muzzle', 0.0092, -0.1125, -0.100, 0.1225, steel, bore=0.0056)
    rod('hole', 0.0057, -0.1105, -0.090, 0.1225, black)
    rod('guide', 0.0052, -0.1105, -0.100, 0.1085, frame)
    body = plate('frame', [(-0.0835, 0.1025), (0.086, 0.1025), (0.0985, 0.1068), (0.1095, 0.1030), (0.1060, 0.0975), (0.0955, 0.0900), (0.0965, 0.0720), (0.1060, 0.0330), (0.1130, 0.0045), (0.0665, -0.0030), (0.0590, 0.0300), (0.0480, 0.0640), (0.0440, 0.0790), (-0.0170, 0.0815), (-0.0260, 0.0865), (-0.0835, 0.0885)], 0.0222, frame, 0)
    body.location.y = 0.0111
    bevel(body, 0.0024, 3)
    rail = [slab('rail', (-0.076 + i * 0.0085, -0.03, 0.0800), (-0.0725 + i * 0.0085, 0.03, 0.0905), black, 0) for i in range(3)]
    cut(body, slab('well', (0.004, -0.002, 0.060), (0.040, 0.002, 0.1), black, 0), *rail)
    strip('guard', curve([(-0.0130, 0.0830), (-0.0175, 0.0690), (-0.0130, 0.0560), (0.0040, 0.0500), (0.0280, 0.0505), (0.0420, 0.0580), (0.0500, 0.0690)]), 0.0052, 0.0098, frame, 0.0012)
    strip('trigger', curve([(0.0215, 0.0850), (0.0205, 0.0750), (0.0160, 0.0660), (0.0125, 0.0590)]), [0.010] * 6 + [0.0085] * 6 + [0.0060] * 7, 0.0068, steel, 0.0010)
    grip = [(0.0525, 0.0805), (0.0885, 0.0855), (0.0905, 0.0700), (0.1000, 0.0320), (0.1055, 0.0085), (0.0690, 0.0030), (0.0630, 0.0300), (0.0525, 0.0640)]
    for y in (-0.0108, 0.0160):
        panel = plate('grip', grip, 0.0052, wood, 0)
        panel.location.y = y
        bevel(panel, 0.0026, 4)
    # 握りの、ひし形の刻み
    inset = plate('check', [(0.0600, 0.0700), (0.0850, 0.0735), (0.0865, 0.0640), (0.0945, 0.0325), (0.0985, 0.0145), (0.0745, 0.0105), (0.0685, 0.0330), (0.0590, 0.0630)], 0.0010, checked(), 0.0004)
    inset.location.y = -0.0156
    for x, z, a in ((0.0700, 0.0775, 20), (0.0880, 0.0120, 70)):
        screw(x, z, -0.0160, steel, 0.0033, a)
    medal = lathe('medal', [(0, 0.0014), (0.0058, 0.0014), (0.0068, 0.0008), (0.0068, -0.001)], gold, 28)
    medal.matrix_world = Matrix.Translation((0.0790, -0.0164, 0.0440)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    rabbit((0.0790, -0.0177, 0.0440), 0.0092, (black, gold), deep=0.0003)
    strip('hammer', curve([(0.0920, 0.1050), (0.0990, 0.1170), (0.1040, 0.1280), (0.1120, 0.1330)]), [0.0120] * 7 + [0.0080] * 6 + [0.0055] * 6, 0.0072, steel, 0.0010)
    plate('stop', [(-0.0110, 0.0965), (0.0330, 0.0975), (0.0400, 0.1035), (0.0300, 0.1050), (0.0210, 0.1010), (-0.0110, 0.1010)], 0.0028, frame, 0.0007).location.y = -0.0108
    safety = plate('safety', [(0.0650, 0.0935), (0.0840, 0.0920), (0.0900, 0.0965), (0.0850, 0.1000), (0.0660, 0.0985)], 0.0032, frame, 0.0008)
    safety.location.y = -0.0108
    for x, z, r, y in ((-0.0060, 0.0988, 0.0032, -0.0118), (0.0860, 0.0960, 0.0036, -0.0118), (0.0470, 0.0745, 0.0040, -0.0110)):
        pin = lathe('pin', [(0, 0.0022), (r * 0.8, 0.0022), (r, 0.0014), (r, -0.001)], steel, 18)
        pin.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    bevel(slab('rear', (0.0690, -0.0085, 0.1335), (0.0790, 0.0085, 0.1400), frame, 0), 0.0008, 2)
    plate('front', [(-0.0990, 0.1335), (-0.0900, 0.1335), (-0.0915, 0.1390), (-0.0960, 0.1390)], 0.0034, frame, 0.0005).location.y = 0.0017
    foot = plate('foot', [(0.0655, -0.0025), (0.1135, 0.0050), (0.1140, 0.0005), (0.0660, -0.0075)], 0.0200, frame, 0.0012)
    foot.location.y = 0.0100
    text = words('SORA STUDIO', 0.0058, (-0.0600, -0.0119, 0.1205), black, wide=1.1, deep=0.0002)
    text.location.y = -0.0119


def rifle():
    """照準器の付いた、木の銃床の小銃"""
    steel, metal, wood, black, gold, hide = nickel(), blued(), walnut(red=1.1), dark(), brass(), leather('sling', (0.12, 0.055, 0.028), 300)
    stock = plate('stock', curve([(-0.345, -0.0060), (-0.352, -0.0165), (-0.338, -0.0270), (-0.180, -0.0370), (-0.040, -0.0455), (0.060, -0.0470), (0.128, -0.0440), (0.158, -0.0520), (0.176, -0.0840), (0.194, -0.1020), (0.216, -0.1000), (0.232, -0.0800), (0.262, -0.0700), (0.340, -0.0980), (0.520, -0.1600)], 4) + curve([(0.543, -0.1590), (0.549, -0.1020), (0.546, -0.0430)], 4) + curve([(0.538, -0.0370), (0.400, -0.0250), (0.300, -0.0180), (0.256, -0.0240), (0.216, -0.0290), (0.182, -0.0160), (0.160, 0.0000), (0.060, 0.0010), (-0.330, 0.0000)], 4), 0.044, wood, 0)
    stock.location.y = 0.022
    bevel(stock, 0.0135, 5)
    cut(stock, rod('bed', 0.0112, -0.37, 0.17, 0.0070, black, sides=24))
    butt = plate('butt', [(0.5415, -0.1600), (0.5500, -0.1590), (0.5560, -0.1010), (0.5530, -0.0400), (0.5450, -0.0385), (0.5475, -0.1010)], 0.0405, black, 0)
    butt.location.y = 0.02025
    bevel(butt, 0.0030, 3)
    turned('barrel', [(0.0040, -0.545), (0.0040, -0.562), (0.0066, -0.562), (0.0074, -0.560), (0.0077, -0.50), (0.0092, -0.12), (0.0128, -0.045), (0.0150, 0.0), (0, 0.0)], 0.0070, metal, sides=32)
    turned('receiver', [(0, -0.004), (0.0158, -0.004), (0.0165, 0.001), (0.0165, 0.142), (0.0150, 0.158), (0.0110, 0.171), (0, 0.171)], 0.0080, metal, sides=36)
    cut(bpy.data.objects['receiver'], slab('port', (0.045, -0.04, 0.0070), (0.118, 0.0060, 0.05), black, 0))
    bevel(slab('ring', (-0.004, -0.0150, -0.012), (0.150, 0.0150, 0.004), metal, 0), 0.002, 2)
    rod('bolt', 0.0098, 0.030, 0.196, 0.0085, steel)
    turned('cock', [(0, 0.190), (0.0088, 0.190), (0.0112, 0.196), (0.0112, 0.206), (0.0088, 0.214), (0, 0.216)], 0.0085, steel)
    pipe('handle', curve([(0.150, -0.0080, 0.0090), (0.152, -0.0200, 0.0060), (0.160, -0.0300, -0.0050), (0.168, -0.0330, -0.0230)], 5), 0.0046, steel, 14)
    knob = lathe('knob', [(0, -0.0098), *[(math.sin(t) * 0.0098, -math.cos(t) * 0.0098) for t in np.linspace(0.3, math.pi - 0.3, 9)], (0, 0.0098)], steel, 24)
    knob.location = (0.170, -0.0335, -0.0290)
    strip('guard', curve([(0.040, -0.0465), (0.060, -0.0500), (0.090, -0.0510), (0.104, -0.0630), (0.122, -0.0700), (0.142, -0.0650), (0.152, -0.0530), (0.168, -0.0560)]), 0.0034, 0.0130, metal, 0.0009)
    strip('trigger', curve([(0.126, -0.0440), (0.127, -0.0520), (0.123, -0.0590), (0.118, -0.0640)]), 0.0044, 0.0060, steel, 0.0008)
    for x, r in ((-0.322, 0.0105), (-0.128, 0.0)):
        band = strip('band', [(x, -0.034 if r else -0.0430), (x, 0.010 if r else 0.0165)], 0.0140, 0.0465, metal, 0.0012)
        cut(band, rod('bore', 0.0085 if r else 0.0098, x - 0.03, x + 0.03, 0.0070, black))
    plate('post', [(-0.5480, 0.0130), (-0.5230, 0.0130), (-0.5300, 0.0165), (-0.5340, 0.0270), (-0.5390, 0.0270)], 0.0030, metal, 0.0005).location.y = 0.0015
    rod('collar', 0.0105, -0.552, -0.522, 0.0070, metal)
    # 照準器：筒・前と後ろのふくらみ・つまみ・2 つの輪
    turned('scope', [(0.0125, -0.0560), (0.0170, -0.0660), (0.0196, -0.0660), (0.0205, -0.0630), (0.0205, -0.0250), (0.0132, 0.0050), (0.0128, 0.0080), (0.0128, 0.1500), (0.0170, 0.1640), (0.0186, 0.1680), (0.0186, 0.2080), (0.0170, 0.2110), (0.0140, 0.2060), (0, 0.2060)], 0.0500, metal, sides=40)
    lens = turned('lens', [(0, -0.0585), (0.0168, -0.0600), (0.0168, -0.0540)], 0.0500, plain('lens', (0.03, 0.05, 0.09), 0.04, 0.2))
    for x in (0.0880, 0.0280):
        torus('clamp', (x, 0, 0.0500), (1, 0, 0), 0.0146, 0.0030, metal, 10, 32)
        bevel(slab('foot', (x - 0.0095, -0.0095, 0.0200), (x + 0.0095, 0.0095, 0.0370), metal, 0), 0.0016, 2)
        screw(x, 0.0285, -0.0096, steel, 0.0036, 50)
    for turn, spot in ((0, (0.0580, 0, 0.0610)), (90, (0.0580, -0.0110, 0.0500))):
        dial = lathe('dial', [(0.0092, 0), (0.0092, 0.0030), (0.0082, 0.0040), (0.0086, 0.0120), (0.0076, 0.0130), (0, 0.0130)], metal, 26)
        dial.matrix_world = Matrix.Translation(spot) @ Matrix.Rotation(math.radians(turn), 4, 'X')
    # 革ひも。銃床の下に、ゆるく渡す
    sling = curve([(-0.128, -0.0480), (-0.060, -0.0660), (0.060, -0.0830), (0.150, -0.0950), (0.280, -0.1180), (0.400, -0.1390), (0.440, -0.1430)], 6)
    strip('sling', sling, 0.0032, 0.0240, hide, 0.0007)
    for x, z in ((-0.128, -0.0465), (0.440, -0.1400)):
        torus('loop', (x, 0, z), (0, 0, 1), 0.0130, 0.0017, metal, 8, 24, 0.55, (0, 1, 0))
    for x, z in ((0.020, -0.0300), (0.205, -0.0560), (0.470, -0.0920)):
        screw(x, z, -0.0222, gold, 0.0042, x * 900)


def knife():
    """片刃の戦闘ナイフ"""
    steel, black, grip, metal = painted('blade', (0.17, 0.17, 0.175), 0.36, 0.9, under=(0.62, 0.62, 0.62), under_metal=1.0, radius=0.0012, amount=0.9, dirty=0.5, reach=0.005, vary=0.02, scale=9, mottle=0.3), dark(), painted('grip', (0.030, 0.031, 0.030), 0.72, 0.0, under=(0.10, 0.10, 0.095), under_metal=0.0, radius=0.0016, amount=0.7, dirt=(0.10, 0.075, 0.05), dirty=0.5, reach=0.006, scale=9), blued()
    edge = Skin('edge', (0.80, 0.80, 0.79), 0.16, 1.0)
    edge = edge.raise_(edge.noise((900, 60, 60), 2), 0.00004).done()
    top = curve([(0.012, 0.0150), (-0.060, 0.0152), (-0.108, 0.0140), (-0.140, 0.0068), (-0.172, -0.0060)], 6)
    low = curve([(-0.172, -0.0060), (-0.140, -0.0145), (-0.100, -0.0175), (-0.030, -0.0160), (0.012, -0.0160)], 6)
    blade = plate('blade', top + low[1:], 0.0046, steel, 0.0003)
    blade.location.y = 0.0023
    # 刃：下の縁を、斜めに削いだ面。上の面だけに、うすい板として重ねる
    inner = [(x + 0.002 * (i / len(low)), z + 0.0092 * min(1.0, i / 6)) for i, (x, z) in enumerate(low)]
    for y in (-0.00245, 0.00245):
        n = len(low)
        verts = [(x, y * 0.98, z - 0.0004) for x, z in low] + [(x, y * 1.10, z) for x, z in inner]
        faces = [(i, i + 1, n + i + 1, n + i) for i in range(n - 1)]
        made = mesh('edge', verts, faces if y > 0 else [f[::-1] for f in faces], [edge])
    groove = plate('fuller', curve([(-0.010, 0.0085), (-0.060, 0.0088), (-0.100, 0.0070)], 5) + curve([(-0.100, 0.0046), (-0.060, 0.0044), (-0.010, 0.0045)], 5), 0.01, black, 0)
    groove.location.y = -0.0010
    teeth = [slab('tooth', (-0.012 - i * 0.0050, -0.01, -0.0190), (-0.0095 - i * 0.0050, 0.01, -0.0135), black, 0) for i in range(6)]
    cut(blade, groove, *teeth)
    guard = plate('guard', curve([(0.010, 0.0235), (0.017, 0.0250), (0.021, 0.0200), (0.020, 0.0), (0.021, -0.0210), (0.015, -0.0290), (0.008, -0.0270), (0.011, -0.0160), (0.011, 0.0140)], 4), 0.0120, metal, 0.0016)
    guard.location.y = 0.0060
    for i in range(7):
        x = 0.0215 + i * 0.0142
        r = 0.0128 + 0.0014 * math.sin(i * 1.05)
        made = lathe('ring', [(0, 0), (r - 0.002, 0), (r, 0.0022), (r + 0.0006, 0.0066), (r, 0.0112), (r - 0.002, 0.0134), (0, 0.0134)], grip, 30)
        made.matrix_world = Matrix.Translation((x, 0, -0.0005)) @ Matrix.Rotation(math.pi / 2, 4, 'Y') @ Matrix.Diagonal((1.12, 0.70, 1, 1))
    pommel = turned('pommel', [(0, 0.1200), (0.0125, 0.1200), (0.0145, 0.1230), (0.0142, 0.1310), (0.0110, 0.1350), (0, 0.1355)], -0.0005, metal)
    pommel.matrix_world = pommel.matrix_world @ Matrix.Diagonal((1.06, 0.72, 1, 1))


def flash():
    """閃光弾：筒・帯・安全てこ・輪。頭が奥（上）を向く"""
    body, metal, pale, black = painted('drab', (0.085, 0.095, 0.060), 0.5, 0.1, under=(0.42, 0.42, 0.40), amount=0.8, radius=0.0015, dirty=0.8, reach=0.008, scale=8), nickel('metal'), painted('pale', (0.52, 0.47, 0.36), 0.55, amount=0.5, radius=0.001, scale=8), dark()
    lathe('body', [(0, 0), (0.0235, 0), (0.0265, 0.0025), (0.0275, 0.006), (0.0275, 0.096), (0.0260, 0.100), (0.0180, 0.104), (0.0150, 0.106), (0.0150, 0.112), (0, 0.112)], body, 40)
    for z in (0.010, 0.092):
        lathe('rib', [(0.0270, z - 0.003), (0.0288, z - 0.0015), (0.0288, z + 0.0015), (0.0270, z + 0.003)], body, 40)
    lathe('band', [(0.0277, 0.060), (0.0279, 0.060), (0.0279, 0.074), (0.0277, 0.074)], pale, 40)
    for z in (0.024, 0.036, 0.048):
        for i in range(8):
            a = TAU * i / 8 + (z > 0.03) * 0.39
            hole = lathe('hole', [(0, 0.0004), (0.0036, 0.0004), (0.0044, -0.001)], black, 14)
            hole.matrix_world = Matrix.Translation((math.cos(a) * 0.0276, math.sin(a) * 0.0276, z)) @ Matrix.Rotation(a, 4, 'Z') @ Matrix.Rotation(math.pi / 2, 4, 'Y')
    wrapped(words('FLASH', 0.0105, (0, -0.0280, 0.0670), black, deep=0.0002, wide=1.0), 0.0280)
    lathe('fuse', [(0.0120, 0.110), (0.0135, 0.112), (0.0135, 0.124), (0.0110, 0.128), (0.0110, 0.138), (0.0085, 0.141), (0, 0.141)], metal, 30)
    lever = [(0.000, 0.143), (0.012, 0.1435), (0.0205, 0.138), (0.0245, 0.125), (0.0290, 0.105), (0.0310, 0.080), (0.0315, 0.040), (0.0330, 0.030)]
    strip('lever', curve(lever, 5), 0.0016, 0.0115, metal, 0.0004)
    torus('ring', (-0.0230, -0.004, 0.1330), (0.25, 1, 0.1), 0.0120, 0.0011, metal, 8, 32)
    pipe('pin', [(0.012, 0, 0.1335), (-0.0115, 0, 0.1335)], 0.0012, metal, 8)


def shells():
    """散弾の箱と、手前にこぼれた 2 発"""
    paper = Skin('paper', (0.36, 0.055, 0.032), 0.78)
    paper = paper.paint((0.50, 0.37, 0.24), paper.ramp(paper.noise(26, 6), 0.66, 0.78)).worn((0.55, 0.44, 0.32), 0.0016, 0.9, 0.85, grain=120).grime((0.05, 0.03, 0.02), 0.01, 0.7, 40).done()
    cream, black, gold, red = painted('cream', (0.60, 0.52, 0.38), 0.75, amount=0.4, radius=0.001, scale=8), dark(), brass(dirty=0.6), painted('red', (0.42, 0.028, 0.022), 0.38, amount=0.3, under=(0.55, 0.25, 0.22), under_metal=0, radius=0.0008, dirty=0.6, reach=0.004, scale=9)

    def shell(at, turn, face=False):
        parts = [lathe('hull', [(0.0098, 0.015), (0.0101, 0.016), (0.0101, 0.062), (0.0088, 0.0655), (0.0062, 0.0640), (0, 0.0600)], red, 28), lathe('base', [(0, 0), (0.0104, 0), (0.0112, 0.0008), (0.0112, 0.0022), (0.0104, 0.0030), (0.0103, 0.0172), (0.0099, 0.0178)], gold, 28), lathe('cap', [(0, -0.0003), (0.0030, -0.0003), (0.0030, 0.001)], black, 14)]
        for one in parts:
            one.matrix_world = Matrix.Translation(at) @ turn @ one.matrix_world

    # 箱は、開いた口が手前（下）。中に、薬莢の底が並ぶ
    x, z0, z1, deep = 0.0250, 0.040, 0.118, 0.0250
    back = [slab('side', (-x, -deep, z0), (-x + 0.0010, deep, z1), paper, 0), slab('side', (x - 0.0010, -deep, z0), (x, deep, z1), paper, 0), slab('face', (-x, -deep, z0), (x, -deep + 0.0010, z1), paper, 0), slab('face', (-x, deep - 0.0010, z0), (x, deep, z1), paper, 0), slab('end', (-x, -deep, z1 - 0.0010), (x, deep, z1), paper, 0)]
    flap = plate('flap', [(-x + 0.001, 0), (x - 0.001, 0), (x - 0.004, 0.020), (-x + 0.004, 0.020)], 0.0009, paper, 0)
    flap.matrix_world = Matrix.Translation((0, -deep + 0.0004, z0)) @ Matrix.Rotation(math.radians(205), 4, 'X')
    slab('label', (-x + 0.003, -deep - 0.0002, 0.062), (x - 0.003, -deep, 0.104), cream, 0)
    words('12', 0.0200, (0, -deep - 0.0004, 0.0900), black, deep=0.0001, wide=0.95)
    words('GAUGE', 0.0068, (0, -deep - 0.0004, 0.0760), black, deep=0.0001)
    words('8 SHELLS', 0.0050, (0, -deep - 0.0004, 0.0680), black, deep=0.0001)
    for i in range(2):
        for j in range(2):
            shell((-0.0115 + i * 0.0230, -0.0115 + j * 0.0230, z0 + 0.003), Matrix.Identity(4))
    shell((-0.0310, 0.0135, 0.0230), Matrix.Rotation(math.radians(84), 4, 'Y'))
    shell((0.0340, 0.0135, -0.0010), Matrix.Rotation(math.radians(-99), 4, 'Y'))


def medkit():
    """緑のほうろうの救急箱"""
    green = painted('green', (0.030, 0.125, 0.062), 0.34, 0.0, under=(0.33, 0.31, 0.29), under_metal=0.7, radius=0.0022, amount=0.9, dirt=(0.05, 0.035, 0.02), dirty=0.8, reach=0.010, scale=6, mottle=0.18)
    white, metal, black = painted('white', (0.72, 0.70, 0.64), 0.36, amount=0.9, radius=0.0012, scale=7), nickel(), dark()
    for lo, hi in ((-0.090, -0.0030), (-0.0018, 0.050)):
        half = slab('half', (-0.092, lo * 0.36 - 0.012, -0.070), (0.092, hi * 0.36 - 0.012, 0.070), green, 0)
        bevel(half, 0.011, 5)
    slab('gasket', (-0.0895, -0.0145, -0.0675), (0.0895, -0.0110, 0.0675), black, 0)
    top = -0.0445
    disc = lathe('disc', [(0.0330, 0), (0.0330, 0.0004), (0, 0.0004)], white, 48)
    disc.matrix_world = Matrix.Translation((0, top, 0.014)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    a, b = 0.0225, 0.0078
    plate('cross', [(x, 0.014 + z) for x, z in ((-b, -a), (b, -a), (b, -b), (a, -b), (a, b), (b, b), (b, a), (-b, a), (-b, b), (-a, b), (-a, -b), (-b, -b))], 0.0006, green, 0).location.y = top - 0.0002
    words('FIRST AID', 0.0185, (0, top - 0.0003, -0.0420), white, deep=0.0002, wide=1.05)
    for x in (-0.050, 0.050):
        bevel(slab('latch', (x - 0.0100, -0.0215, 0.0690), (x + 0.0100, -0.0040, 0.0740), metal, 0), 0.0012, 2)
        bevel(slab('tongue', (x - 0.0060, -0.0300, 0.0735), (x + 0.0060, -0.0100, 0.0760), metal, 0), 0.0008, 2)
    pipe('handle', curve([(-0.028, -0.0130, 0.0700), (-0.030, -0.0130, 0.0830), (-0.020, -0.0130, 0.0890), (0.020, -0.0130, 0.0890), (0.030, -0.0130, 0.0830), (0.028, -0.0130, 0.0700)], 5), 0.0032, metal, 12)


# ---- アタッシュケース ----

def loop(half_x, half_y, corner, parts=7):
    """角の丸い四角の線（x・y）。右手前の角から、左回り"""
    out = []
    for sx, sy, a in ((1, -1, -90), (1, 1, 0), (-1, 1, 90), (-1, -1, 180)):
        for k in range(parts + 1):
            t = math.radians(a + 90 * k / parts)
            out.append((sx * (half_x - corner) + math.cos(t) * corner, sy * (half_y - corner) + math.sin(t) * corner))
    return out


def dish(name, half_x, half_y, corner, profile, mat, cap=False, turns=None, parts=7):
    """角の丸い四角に沿って、断面（内側へ入る幅, 高さ）を 1 周させた形。cap なら、終わりをふさぐ。turns は、残す角（0〜3）とその前後の長さ"""
    rings = [loop(half_x - inset, half_y - inset, max(0.002, corner - inset), parts) for inset, _ in profile]
    n = len(rings[0])
    verts = [(x, y, z) for ring, (_, z) in zip(rings, profile) for x, y in ring]
    faces = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(len(profile) - 1) for i in range(n)]
    if turns is not None:
        seat = parts + 1
        faces = [f for f in faces if (f[0] % n) // seat == turns and (f[1] % n) // seat == turns]
    if cap:
        faces.append(tuple(range((len(profile) - 1) * n, len(profile) * n)))
    return mesh(name, verts, faces, [mat], smooth=True)


def stitches(half_x, half_y, corner, z, mat, step=0.0092, long=0.0058, thick=0.0008):
    """縫い目を、ぐるりと 1 周"""
    line = [Vector((*p, z)) for p in loop(half_x, half_y, corner, 10)]
    line.append(line[0])
    verts, faces, left = [], [], 0.0
    for a, b in zip(line, line[1:]):
        size = (b - a).length
        way = (b - a).normalized() if size > 1e-6 else Vector((1, 0, 0))
        side = Vector((-way.y, way.x, 0))
        while left + long < size:
            p, q, n = a + way * left, a + way * (left + long), len(verts)
            for m, w, h in ((p, 0.6, 0.1), ((p + q) / 2, 1, 1.0), (q, 0.6, 0.1)):
                verts += [tuple(m + side * thick * w), tuple(m + Vector((0, 0, thick * h))), tuple(m - side * thick * w)]
            faces += [(n, n + 1, n + 4, n + 3), (n + 1, n + 2, n + 5, n + 4), (n + 3, n + 4, n + 7, n + 6), (n + 4, n + 5, n + 8, n + 7)]
            left += step
        left -= size
    return mesh('stitches', verts, faces, [mat], smooth=True)


CASE = dict(half_x=0.456, half_y=0.291, corner=0.040)


def corners(z0, z1, mat, top):
    """角に打った、真鍮の当て金"""
    for turn in range(4):
        dish('corner', CASE['half_x'] + 0.0012, CASE['half_y'] + 0.0012, CASE['corner'] + 0.0012, [(0.012, z0), (0.004, z0 + (0.003 if top else -0.003)), (0, z0 + (0.012 if top else -0.012)), (0, z1)], mat, turns=turn, parts=9)


def tray():
    """アタッシュケースの下の皿。底の布が z = -0.088、縁が z = 0。奥（ちょうつがい）が y = 0、手前へ 0.582"""
    hide, metal, thread, cloth, dim = leather(), brass(dirty=0.8), painted('thread', (0.42, 0.31, 0.18), 0.8, amount=0.1, scale=9), Skin('cloth', (0.040, 0.030, 0.024), 0.95), nickel()
    cloth = cloth.raise_(cloth.noise(700, 2), 0.0002).paint((0.075, 0.058, 0.046), cloth.ramp(cloth.noise(14, 5), 0.4, 0.8)).done()
    move = Matrix.Translation((0, -CASE['half_y'], 0))
    before = set(bpy.data.objects)
    dish('outer', **CASE, profile=[(0.020, -0.132), (0.008, -0.130), (0.002, -0.124), (0, -0.114), (0, -0.0050)], mat=hide)
    dish('lip', **CASE, profile=[(-0.0012, -0.0085), (-0.0026, -0.0070), (-0.0026, -0.0010), (-0.0012, 0.0006), (0.0110, 0.0006), (0.0125, -0.0010), (0.0125, -0.0090)], mat=rim())
    dish('inner', **CASE, profile=[(0.0120, -0.0060), (0.0135, -0.0100), (0.0150, -0.0760), (0.0200, -0.0850), (0.0290, -0.0880)], mat=cloth, cap=True)
    dish('welt', **CASE, profile=[(0.0128, -0.0085), (0.0165, -0.0095), (0.0175, -0.0125), (0.0165, -0.0155), (0.0130, -0.0165)], mat=hide)
    for z in (-0.0200, -0.1080):
        line = stitches(CASE['half_x'] + 0.0004, CASE['half_y'] + 0.0004, CASE['corner'], z, thread)
    corners(-0.1320, -0.0920, metal, True)
    # 手前の掛け金と、持ち手
    y = -CASE['half_y']
    for x in (-0.255, 0.255):
        bevel(slab('plate', (x - 0.034, y - 0.0040, -0.062), (x + 0.034, y + 0.002, -0.010), metal, 0), 0.0024, 3)
        bevel(slab('slide', (x - 0.012, y - 0.0085, -0.040), (x + 0.012, y - 0.003, -0.022), dim, 0), 0.0020, 3)
        for sx in (-0.027, 0.027):
            for z in (-0.055, -0.017):
                screw(x + sx, z, y - 0.0040, dim, 0.0028, sx * 3000)
    for x in (-0.078, 0.078):
        bevel(slab('seat', (x - 0.013, y - 0.0050, -0.078), (x + 0.013, y + 0.002, -0.048), metal, 0), 0.0024, 3)
        torus('loop', (x, y - 0.0110, -0.063), (1, 0, 0), 0.0100, 0.0024, metal, 10, 24)
    grip = curve([(-0.078, y - 0.0180, -0.063), (-0.070, y - 0.0330, -0.063), (-0.040, y - 0.0420, -0.063), (0.040, y - 0.0420, -0.063), (0.070, y - 0.0330, -0.063), (0.078, y - 0.0180, -0.063)], 6)
    n = len(grip)
    pipe('grip', grip, [0.0055 + 0.0045 * math.sin(math.pi * i / (n - 1)) ** 0.6 for i in range(n)], hide, 18)
    for x in (-0.30, 0.30):
        rod('hinge', 0.0052, x - 0.040, x + 0.040, 0.0005, metal, y=CASE['half_y'] + 0.0030)
    for one in [one for one in bpy.data.objects if one not in before]:
        one.matrix_world = move @ one.matrix_world


def lid():
    """アタッシュケースのふた。閉じた形（縁が z = 0、天が z = 0.062）で作り、サイトの側で、奥の縁を軸に開く"""
    hide, metal, thread, cloth, strap = leather(), brass(dirty=0.8), painted('thread', (0.42, 0.31, 0.18), 0.8, amount=0.1, scale=9), Skin('cloth', (0.075, 0.050, 0.036), 0.92), leather('strap', (0.15, 0.072, 0.036), 340)
    cloth = cloth.raise_(cloth.noise(700, 2), 0.0002).paint((0.115, 0.080, 0.058), cloth.ramp(cloth.noise(12, 5), 0.4, 0.8)).grime((0.02, 0.014, 0.010), 0.02, 0.8).done()
    move = Matrix.Translation((0, -CASE['half_y'], 0))
    before = set(bpy.data.objects)
    dish('outer', **CASE, profile=[(0, 0.0050), (0, 0.046), (0.002, 0.056), (0.008, 0.062), (0.020, 0.064)], mat=hide, cap=True)
    dish('lip', **CASE, profile=[(0.0125, 0.0090), (0.0125, 0.0010), (0.0110, -0.0002), (-0.0012, -0.0002), (-0.0026, 0.0010), (-0.0026, 0.0070), (-0.0012, 0.0085)], mat=rim())
    inner = dish('inner', **CASE, profile=[(0.0290, 0.0560), (0.0200, 0.0535), (0.0150, 0.0450), (0.0135, 0.0100), (0.0120, 0.0060)], mat=cloth)
    ring = loop(CASE['half_x'] - 0.029, CASE['half_y'] - 0.029, 0.011)
    mesh('floor', [(x, y, 0.0560) for x, y in ring], [tuple(range(len(ring)))[::-1]], [cloth])
    dish('welt', **CASE, profile=[(0.0130, 0.0165), (0.0165, 0.0155), (0.0175, 0.0125), (0.0165, 0.0095), (0.0128, 0.0085)], mat=hide)
    for z in (0.0200,):
        stitches(CASE['half_x'] + 0.0004, CASE['half_y'] + 0.0004, CASE['corner'], z, thread)
    corners(0.0640, 0.0300, metal, False)
    # 内側の物入れ：革の袋と、とめ具
    x0, x1, y0, y1 = -0.39, 0.39, -0.02, 0.225
    n = 40
    verts, faces = [], []
    for j in range(7):
        for i in range(n + 1):
            u, v = i / n, j / 6
            puff = 0.016 * math.sin(math.pi * min(1, v * 1.4)) * (0.8 + 0.2 * math.cos(u * TAU * 3))
            verts.append((x0 + (x1 - x0) * u, y1 + (y0 - y1) * v, 0.0545 - puff))
    for j in range(6):
        for i in range(n):
            a = j * (n + 1) + i
            faces.append((a, a + 1, a + n + 2, a + n + 1))
    pocket = mesh('pocket', verts, faces, [strap], smooth=True)
    pocket.modifiers.new('thick', 'SOLIDIFY').thickness = 0.002
    bevel(slab('trim', (x0 - 0.004, y0 - 0.014, 0.046), (x1 + 0.004, y0 + 0.004, 0.054), hide, 0), 0.0025, 3)
    for x in (-0.13, 0.13):
        bevel(slab('tab', (x - 0.016, y0 - 0.050, 0.0425), (x + 0.016, y0 + 0.060, 0.0455), hide, 0), 0.0012, 2)
        stud = lathe('stud', [(0, -0.0040), (0.0050, -0.0036), (0.0066, -0.0010), (0.0066, 0.001)], metal, 22)
        stud.location = (x, y0 + 0.042, 0.0425)
    for x in (-0.255, 0.255):
        bevel(slab('hasp', (x - 0.018, -CASE['half_y'] - 0.0045, 0.0060), (x + 0.018, -CASE['half_y'] + 0.002, 0.030), metal, 0), 0.0020, 3)
    for one in [one for one in bpy.data.objects if one not in before]:
        one.matrix_world = move @ one.matrix_world


TOP = ((0, 89), (30, 40))
MAKERS = {
    'pistol': lambda: craft('re-pistol', lying(pistol), 1024, TOP, 32, 0.5, 0.012),
    'rifle': lambda: craft('re-rifle', lying(rifle), 1024, TOP, 32, 0.5, 0.02),
    'knife': lambda: craft('re-knife', lying(knife), 512, TOP, 30, 0.5, 0.010),
    'flash': lambda: craft('re-flash', lying(flash), 512, TOP, 32, 0.5, 0.012),
    'shells': lambda: craft('re-shells', lying(shells), 512, TOP, 32, 0.5, 0.012),
    'medkit': lambda: craft('re-medkit', lying(medkit), 512, TOP, 34, 0.5, 0.02),
    'tray': lambda: craft('re-tray', tray, 1024, ((0, 60), (200, 30)), 40, 0.6, 0.06),
    'lid': lambda: craft('re-lid', lid, 1024, ((0, -50), (200, 40)), 40, 0.6, 0.05),
}

if __name__ == '__main__':
    for name in arguments() or MAKERS:
        start()
        MAKERS[name]()
