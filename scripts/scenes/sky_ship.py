"""
雲の海を渡る騎空艇（碧の空の世界）。ほかの人の素材は使わず、ぜんぶ式と手で組む。
使い方: blender -b --factory-startup -P scripts/scenes/sky_ship.py -- 向き 横の画素数 書き出し先
  向き: hero（表紙。斜め前から）・side（横から）・away（うしろ姿）
"""
import math
import random
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).resolve().parent))
import bpy
from mathutils import Vector

import ink
import kit
from kit import lamp, material, mesh, tube

view, wide, out = kit.arguments()[:3]
wide = int(wide)
kit.start()
random.seed(4)

HULL = material('hull', (0.33, 0.135, 0.055), 0.62, spots=((0.17, 0.06, 0.025), (1.2, 9, 14), 0.42, 0.68))
LOW = material('low', (0.050, 0.120, 0.33), 0.55, spots=((0.03, 0.07, 0.20), (1.4, 8, 12), 0.45, 0.7))
CREAM = material('cream', (0.82, 0.73, 0.55), 0.6, spots=((0.62, 0.50, 0.33), (2, 9, 12), 0.5, 0.72))
GOLD = material('gold', (0.86, 0.52, 0.13), 0.36, metal=0.45)
DECK = material('deck', (0.55, 0.34, 0.17), 0.7, spots=((0.36, 0.20, 0.09), (1, 16, 3), 0.45, 0.65))
SPAR = material('spar', (0.29, 0.13, 0.06), 0.6)
ROPE = material('rope', (0.20, 0.115, 0.06), 0.9)
BLUE = material('blue', (0.045, 0.17, 0.52), 0.6)
PANE = kit.light_material('pane', (1.0, 0.72, 0.30), 1.6)
BRASS = material('brass', (0.80, 0.47, 0.15), 0.3, metal=0.7)


def sail_material(name, base, edge, crest=None):
    """帆布。縁に、色の帯と縫い目が入る。UV の u は横、v は上から下"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    b = nodes['Principled BSDF']
    b.inputs['Roughness'].default_value = 0.85
    b.inputs['Subsurface Weight'].default_value = 0.0
    uv, split = nodes.new('ShaderNodeUVMap'), nodes.new('ShaderNodeSeparateXYZ')
    links.new(uv.outputs[0], split.inputs[0])
    def math_(kind, a, c, clamp=False):
        one = nodes.new('ShaderNodeMath')
        one.operation, one.use_clamp = kind, clamp
        for slot, value in zip(one.inputs, (a, c)):
            if value is None: continue
            if hasattr(value, 'links'): links.new(value, slot)
            else: slot.default_value = value
        return one.outputs[0]
    v = split.outputs['Y']
    band = math_('MULTIPLY', math_('GREATER_THAN', v, 0.80), math_('LESS_THAN', v, 0.90))
    # 帆布をはいだ縫い目
    seam = math_('LESS_THAN', math_('FRACT', math_('MULTIPLY', split.outputs['X'], 6), None), 0.035)
    mix, dark = nodes.new('ShaderNodeMix'), nodes.new('ShaderNodeMix')
    for one in (mix, dark): one.data_type = 'RGBA'
    dark.inputs['A'].default_value, dark.inputs['B'].default_value = (*base, 1), (*(c * 0.72 for c in base), 1)
    links.new(seam, dark.inputs['Factor'])
    links.new(dark.outputs['Result'], mix.inputs['A'])
    mix.inputs['B'].default_value = (*edge, 1)
    if crest:
        # 大きな帆にだけ、工房の印を染める。場所は帆の真ん中で、縦は帆の形に合わせて伸ばす
        spot, mark = nodes.new('ShaderNodeMapping'), nodes.new('ShaderNodeTexImage')
        spot.inputs['Location'].default_value, spot.inputs['Scale'].default_value = (-0.52, 1.36, 0), (2.05, -2.5, 1)
        mark.image, mark.extension = bpy.data.images.load(crest), 'CLIP'
        mark.image.colorspace_settings.name = 'Non-Color'
        links.new(uv.outputs[0], spot.inputs[0])
        links.new(spot.outputs[0], mark.inputs[0])
        band = math_('MAXIMUM', band, mark.outputs[0])
    links.new(band, mix.inputs['Factor'])
    links.new(mix.outputs['Result'], b.inputs['Base Color'])
    glow, both = nodes.new('ShaderNodeBsdfTranslucent'), nodes.new('ShaderNodeMixShader')
    links.new(mix.outputs['Result'], glow.inputs['Color'])
    both.inputs[0].default_value = 0.35
    links.new(b.outputs[0], both.inputs[1])
    links.new(glow.outputs[0], both.inputs[2])
    links.new(both.outputs[0], nodes['Material Output'].inputs['Surface'])
    return m


SAIL = sail_material('sail', (0.95, 0.90, 0.78), (0.055, 0.20, 0.56))
CREST = sail_material('crest', (0.95, 0.90, 0.78), (0.055, 0.20, 0.56), str(Path(__file__).resolve().parents[2] / 'node_modules/.cache/scenes/sky/mark.png'))
WING = sail_material('wing', (0.90, 0.92, 0.93), (0.07, 0.33, 0.66))


def sheet(name, points, mat, part=None):
    """点の格子（縦 × 横 × 3）を、布の面にする"""
    n, m = len(points), len(points[0])
    verts = [tuple(p) for row in points for p in row]
    faces = [(i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j) for i in range(n - 1) for j in range(m - 1)]
    made = mesh(name, verts, faces, [mat], smooth=True)
    uv = made.data.uv_layers.new(name='UVMap')
    for loop in made.data.loops:
        i, j = divmod(loop.vertex_index, m)
        uv.data[loop.index].uv = (j / (m - 1), i / (n - 1))
    return made


# ---- 船体。船尾（t=0）から船首（t=1）まで、断面をつなぐ ----
X0, LONG = -12.5, 25.5


def sheer(t):
    return 1.55 + 2.3 * max(0, (0.30 - t) / 0.30) ** 1.3 + 2.5 * max(0, (t - 0.60) / 0.40) ** 2.1


def beam(t):
    return 3.25 * (1 - max(0, (t - 0.44) / 0.56) ** 2.5) if t > 0.44 else 3.25 - 0.95 * ((0.44 - t) / 0.44) ** 1.9


def keel(t):
    return -2.9 + 4.9 * max(0, (t - 0.56) / 0.44) ** 2.5 + 1.9 * max(0, (0.24 - t) / 0.24) ** 1.7


def rib(t, v, grow=0.0):
    """断面の上の点。v は、竜骨 0 から舷 1"""
    full = 0.40 + 0.45 * max(0, (t - 0.5) / 0.5) ** 1.3
    b = beam(t) * v ** full * (1 - 0.07 * max(0, v - 0.6) ** 1.5 * 4)
    x = X0 + LONG * t + 1.5 * max(0, (t - 0.62) / 0.38) ** 2 * v ** 1.6 - 1.1 * max(0, (0.12 - t) / 0.12) * v
    return x, b + grow, keel(t) + (sheer(t) - keel(t)) * v ** 1.12


def shell(name, low, high, mat, grow, steps=(120, 16)):
    """船体の、高さ low から high までの帯。両舷"""
    for side in (1, -1):
        rows = []
        for i in range(steps[1] + 1):
            v = low + (high - low) * i / steps[1]
            row = []
            for j in range(steps[0] + 1):
                t = j / steps[0]
                x, y, z = rib(t, max(v, 1e-3), grow * (1 - max(0, (t - 0.96) / 0.04)))
                row.append((x, side * y, z))
            rows.append(row)
        sheet(f'{name}{side}', rows, mat)['part'] = hash(name) % 200 + 20


shell('low', 0.0, 0.46, LOW, 0.0, (120, 14))
shell('line', 0.45, 0.50, GOLD, 0.05, (120, 2))
shell('hull', 0.49, 0.86, HULL, 0.0, (120, 14))
shell('strake', 0.67, 0.70, SPAR, 0.07, (120, 2))
shell('strip', 0.845, 0.875, GOLD, 0.08, (120, 2))
shell('rail', 0.87, 1.0, CREAM, 0.02, (120, 5))
# 舷の上の縁
for side in (1, -1):
    tube(f'cap{side}', [((rib(t, 1)[0], side * rib(t, 1)[1], rib(t, 1)[2] + 0.04), 0.13) for t in np.linspace(0, 1, 70)], GOLD, 8)
# 竜骨と、船首へ立ち上がる柱
tube('keel', [((rib(t, 0.001)[0], 0, keel(t) - 0.10), 0.20) for t in np.linspace(0.02, 1, 60)] + [((X0 + LONG + 1.45, 0, sheer(1) - 0.2), 0.20)], SPAR, 8)
# 船尾の板と窓
stern = [[(rib(0, max(v, 1e-3))[0] - 0.02, s * rib(0, max(v, 1e-3))[1], rib(0, max(v, 1e-3))[2]) for s in np.linspace(-1, 1, 9)] for v in np.linspace(0, 1, 9)]
sheet('stern', stern, HULL)
for k in range(5):
    y = -1.5 + 0.75 * k
    for z, h in ((2.35, 0.62), (1.05, 0.5)):
        x = rib(0, 0.8)[0] - 0.12
        kit.slab(f'frame{k}{z}', (x - 0.05, y - 0.31, z - h), (x + 0.12, y + 0.31, z + h * 0.62), GOLD, 0.03)
        kit.slab(f'pane{k}{z}', (x - 0.09, y - 0.22, z - h + 0.10), (x, y + 0.22, z + h * 0.62 - 0.10), PANE, 0.02)
for z in (3.1, 1.72, 0.42):
    kit.slab(f'sill{z}', (rib(0, 0.8)[0] - 0.30, -2.25, z), (rib(0, 0.8)[0] + 0.1, 2.25, z + 0.16), GOLD, 0.04)
# 舷の窓
for t in np.linspace(0.13, 0.60, 8):
    for side in (1, -1):
        x, y, z = rib(t, 0.775)
        tube(f'port{t:.2f}{side}', [((x, side * (y - 0.05), z), 0.25), ((x, side * (y + 0.11), z), 0.25)], GOLD, 14)
        tube(f'eye{t:.2f}{side}', [((x, side * (y - 0.05), z), 0.165), ((x, side * (y + 0.125), z), 0.165)], PANE, 14)
# 甲板：まん中は低く、船首と船尾は 1 段高い
for a, b, drop in ((0.0, 0.27, 0.75), (0.27, 0.74, 0.62), (0.74, 0.995, 0.85)):
    rows = []
    for s in np.linspace(-1, 1, 9):
        rows.append([(rib(t, 0.92)[0], s * rib(t, 0.9)[1] * 0.99, min(sheer(t) - drop * (0.55 if t > 0.9 else 1), 99)) for t in np.linspace(a, b, 24)])
    sheet(f'deck{a}', rows, DECK)
# 船尾の部屋
def house(x0, x1, y, z0, z1, roof):
    kit.slab('house', (x0, -y, z0), (x1, y, z1), CREAM, 0.05)
    rows = [[(x, s * (y + 0.32), z1 + 0.05 + roof * (1 - abs(s) ** 1.6)) for x in np.linspace(x0 - 0.35, x1 + 0.35, 12)] for s in np.linspace(-1, 1, 15)]
    sheet('roof', rows, BLUE)
    for s in (1, -1):
        tube('eave', [((x0 - 0.35, s * (y + 0.32), z1 + 0.05), 0.08), ((x1 + 0.35, s * (y + 0.32), z1 + 0.05), 0.08)], GOLD, 6)
        for x in np.linspace(x0 + 0.7, x1 - 0.7, 3):
            kit.slab('w', (x - 0.30, s * y - 0.06, z0 + 0.55), (x + 0.30, s * y + 0.06, z1 - 0.28), GOLD, 0.03)
            kit.slab('p', (x - 0.21, s * y - 0.09, z0 + 0.64), (x + 0.21, s * y + 0.09, z1 - 0.37), PANE, 0.02)
house(-12.0, -8.2, 1.75, 2.6, 4.9, 0.85)
for x, y in ((-12.9, 1.6), (-12.9, -1.6)):
    tube('lamp-post', [((x, y, 3.3), 0.06), ((x - 0.25, y, 4.6), 0.05)], SPAR, 6)
    tube('lamp', [((x - 0.25, y, 4.55), 0.05), ((x - 0.25, y, 4.65), 0.24), ((x - 0.25, y, 5.1), 0.24), ((x - 0.25, y, 5.35), 0.04)], PANE, 8)
    tube('lamp-hat', [((x - 0.25, y, 5.08), 0.30), ((x - 0.25, y, 5.40), 0.05)], GOLD, 8)

# ---- 船首の飾り：首の長い鳥。くちばしと、冠羽 ----
neck = [(13.2, 0, 3.2), (14.4, 0, 3.7), (15.35, 0, 4.7), (15.55, 0, 5.9), (15.15, 0, 7.0), (15.05, 0, 7.75), (15.6, 0, 8.25), (16.4, 0, 8.05), (17.15, 0, 7.5)]
curve = []
for i in range(len(neck) - 1):
    p = [np.array(neck[max(0, min(len(neck) - 1, i + k))], float) for k in (-1, 0, 1, 2)]
    for u in np.linspace(0, 1, 8, endpoint=False):
        curve.append(0.5 * (2 * p[1] + (p[2] - p[0]) * u + (2 * p[0] - 5 * p[1] + 4 * p[2] - p[3]) * u * u + (3 * p[1] - p[0] - 3 * p[2] + p[3]) * u ** 3))
wide_at = lambda k: 0.62 - 0.32 * smooth_(k, 0, 0.62) + 0.16 * math.exp(-((k - 0.78) / 0.09) ** 2) - 0.36 * smooth_(k, 0.86, 1.0)
def smooth_(x, a, b):
    x = max(0, min(1, (x - a) / (b - a)))
    return x * x * (3 - 2 * x)
tube('neck', [(tuple(p), max(0.05, wide_at(k / len(curve)))) for k, p in enumerate(curve)], CREAM, 16)
for k in range(7):
    p = curve[10 + k * 6]
    away_ = Vector((-1, 0, 0.55 + 0.05 * k)).normalized()
    size = 1.25 - 0.09 * k
    for s in (0,):
        root, tip = Vector(p), Vector(p) + away_ * size
        rows = [[tuple(root.lerp(tip, u) + Vector((0, 0, 1)) * (w * 0.30 * (1 - u) ** 0.7)) for u in np.linspace(0, 1, 6)] for w in (-1, 1)]
        sheet('crest', rows, BLUE if k % 2 else GOLD)
for s in (1, -1):
    tube('eye', [((15.75, s * 0.24, 8.18), 0.12), ((15.75, s * 0.34, 8.18), 0.10)], LOW, 10)
    # 船首から胸へ流れる金の飾り
    tube('scroll', [((X0 + LONG * t + 1.4, s * (rib(t, 0.95)[1] + 0.12), rib(t, 0.95)[2] - 0.35 * math.sin((t - 0.8) * 26)), 0.10) for t in np.linspace(0.82, 0.995, 26)], GOLD, 6)

# ---- 帆柱と帆 ----
TURN = math.radians(33)  # 横から見ても帆の面が見えるよう、帆桁を回しておく


def spar(a, b, thick, thin=None):
    tube('spar', [(tuple(a), thin or thick), (tuple((Vector(a) + Vector(b)) / 2), thick), (tuple(b), thin or thick)], SPAR, 10)


def square(x, y0, top, bottom, w0, w1, belly, turn=TURN, cloth=None):
    """横帆。風を受けて、前へふくらむ"""
    along, ahead = Vector((math.sin(turn), math.cos(turn), 0)), Vector((math.cos(turn), -math.sin(turn), 0))
    rows = []
    for v in np.linspace(0, 1, 18):
        w = w0 + (w1 - w0) * v
        rows.append([tuple(Vector((x, y0, top + (bottom - top) * v + 0.55 * v ** 3 * (1 - u * u))) + along * (u * w / 2) + ahead * (0.28 + belly * math.sin(math.pi * min(1, v * 0.93 + 0.05)) ** 0.8 * (1 - 0.55 * u * u))) for u in np.linspace(-1, 1, 25)])
    sheet('sail', rows, cloth or SAIL)
    for z, w in ((top + 0.06, w0),):
        spar(Vector((x, y0, z)) - along * (w / 2 + 0.5) + ahead * 0.2, Vector((x, y0, z)) + along * (w / 2 + 0.5) + ahead * 0.2, 0.13, 0.06)
    # 裾を引く綱
    for u in (-1, 1):
        at = Vector((x, y0, bottom)) + along * (u * w1 / 2) + ahead * 0.35
        tube('sheet-rope', [(tuple(at), 0.035), (x - 2.2, u * 2.6, 2.0) and ((x - 2.0, u * 2.7, 2.1), 0.035)], ROPE, 5)


def mast(x, foot, top, thick):
    tube('mast', [((x, 0, foot), thick), ((x - 0.25, 0, top), thick * 0.45)], SPAR, 12)
    for z in (foot + (top - foot) * 0.52,):
        tube('top', [((x - 0.1, 0, z), 0.35), ((x - 0.1, 0, z + 0.28), 0.72), ((x - 0.1, 0, z + 0.42), 0.72)], CREAM, 16)
    # 横静索と、段の綱
    for s in (1, -1):
        feet = [Vector((x - 1.9 + 0.95 * k, s * 3.12, 1.55)) for k in range(4)]
        head = Vector((x - 0.12, s * 0.12, foot + (top - foot) * 0.52))
        for one in feet:
            tube('shroud', [(tuple(one), 0.035), (tuple(head), 0.03)], ROPE, 5)
        for k in range(1, 8):
            a, b = feet[0].lerp(head, k / 9), feet[-1].lerp(head, k / 9)
            tube('ratline', [(tuple(a), 0.02), (tuple(b), 0.02)], ROPE, 4)


def pennant(x, z, long_, mat):
    rows = [[(x - long_ * u, 0.34 * math.sin(u * 7.5) * u, z + (0.42 * (1 - u) + 0.03) * s + 0.30 * math.sin(u * 5.2) * u) for u in np.linspace(0, 1, 26)] for s in (-1, 0, 1)]
    sheet('pennant', rows, mat)


mast(1.2, 0.8, 18.6, 0.30)
mast(8.0, 1.6, 15.4, 0.26)
mast(-6.2, 2.4, 14.4, 0.24)
square(1.2, 0, 11.4, 4.5, 8.6, 9.8, 2.0, cloth=CREST)
square(1.2, 0, 16.6, 11.9, 6.0, 8.2, 1.4)
square(8.0, 0, 9.8, 4.6, 7.0, 7.8, 1.6)
square(8.0, 0, 13.9, 10.3, 4.9, 6.7, 1.15)
square(-6.2, 0, 13.2, 9.2, 4.4, 5.8, 1.05)
# 船尾の縦帆
a, b, c, d = (Vector(p) for p in ((-6.5, 0, 8.4), (-11.6, 0.3, 10.2), (-6.5, 0, 5.4), (-12.6, 0.3, 5.7)))
sheet('spanker', [[tuple(a.lerp(b, u).lerp(c.lerp(d, u), v) + Vector((0, -1.0 * math.sin(math.pi * u) * math.sin(math.pi * v) ** 0.7, 0))) for u in np.linspace(0, 1, 16)] for v in np.linspace(0, 1, 14)], SAIL)
spar(a, b, 0.10, 0.05)
spar(c, d, 0.11, 0.06)
# 船首の三角の帆
for foot, head, back in (((14.9, 0, 5.4), (8.1, 0, 13.6), (9.6, 0.5, 5.2)), ((13.2, 0, 4.7), (8.0, 0, 9.9), (8.9, 0.5, 4.3))):
    f, h, k = (Vector(p) for p in (foot, head, back))
    sheet('jib', [[tuple(f.lerp(h, v).lerp(k.lerp(h, v), u) + Vector((0, -0.9 * math.sin(math.pi * u) * (1 - v) ** 0.8, 0))) for u in np.linspace(0, 1, 12)] for v in np.linspace(0, 0.995, 18)], SAIL)
    tube('stay', [(foot, 0.035), (head, 0.035)], ROPE, 5)
for a, b in (((8.0, 0, 15.2), (1.1, 0, 18.2)), ((1.1, 0, 18.2), (-6.3, 0, 14.0)), ((-6.3, 0, 14.0), (-12.6, 0, 4.4))):
    tube('stay', [(a, 0.018), (b, 0.018)], ROPE, 4)
pennant(0.95, 19.0, 4.6, BLUE)
pennant(7.75, 15.7, 3.4, BLUE)
pennant(-6.45, 14.7, 3.0, BLUE)

# ---- 翼：骨の間に布を張った、扇のような 2 対 ----
def wing(x, z, span, back, up, side, ribs=7, sweep=1.0):
    root = Vector((x, side * 3.0, z))
    tips = []
    for k in range(ribs):
        a = -0.35 + sweep * 1.55 * k / (ribs - 1)
        r = span * (1 - 0.40 * (k / (ribs - 1)) ** 1.4)
        tips.append(root + Vector((-math.sin(a) * r * back + 0.6, side * math.cos(a) * r, up * r * (0.55 - 0.45 * k / (ribs - 1)))))
    for k, tip in enumerate(tips):
        mid = root.lerp(tip, 0.5) + Vector((0, 0, 0.32))
        tube('rib', [(tuple(root), 0.17), (tuple(mid), 0.11), (tuple(tip), 0.04)], GOLD, 7)
    for k in range(ribs - 1):
        p, q = tips[k], tips[k + 1]
        rows = []
        for u in np.linspace(0.04, 1, 16):
            row = []
            for w in np.linspace(0, 1, 9):
                one = root.lerp(p, u).lerp(root.lerp(q, u), w)
                # 縁は、骨と骨の間でくぼむ
                pull = 1 - 0.13 * math.sin(math.pi * w) * u ** 3
                one = root + (one - root) * pull + Vector((0, 0, 0.32 * math.sin(math.pi * u) - 0.22 * math.sin(math.pi * w) * u))
                row.append(tuple(one))
            rows.append(row)
        sheet('web', rows, WING)


for side in (1, -1):
    wing(3.4, 0.2, 12.5, 1.0, 0.80, side)
    wing(-6.4, 0.6, 7.6, 1.1, 0.62, side, ribs=6)

# ---- 船尾の舵と、2 つのプロペラ ----
rows = [[(-12.2 - 2.9 * u * (0.5 + 0.5 * math.sin(math.pi * v)), 0, -2.3 + 3.6 * v) for u in np.linspace(0, 1, 6)] for v in np.linspace(0, 1, 12)]
sheet('rudder', rows, WING)
for side in (1, -1):
    c = Vector((-13.4, side * 3.6, 0.1))
    tube('arm', [((-11.4, side * 2.0, 0.6), 0.16), (tuple(c + Vector((0.5, 0, 0))), 0.14)], SPAR, 8)
    tube('pod', [(tuple(c + Vector((x, 0, 0))), r) for x, r in ((1.3, 0.05), (0.9, 0.34), (0, 0.42), (-0.5, 0.30), (-0.85, 0.04))], BRASS, 14)
    ring = [(tuple(c + Vector((-0.35, 1.75 * math.cos(a), 1.75 * math.sin(a)))), 0.09) for a in np.linspace(0, math.tau, 41)]
    tube('ring', ring, BRASS, 7)
    for k in range(4):
        a = math.tau * k / 4 + 0.4
        way, across = Vector((0, math.cos(a), math.sin(a))), Vector((0, -math.sin(a), math.cos(a)))
        sheet('blade', [[tuple(c + Vector((-0.35, 0, 0)) + way * (0.25 + 1.38 * u) + (across * math.cos(0.7) + Vector((1, 0, 0)) * math.sin(0.7)) * (w * 0.34 * math.sin(0.5 + 2.2 * u))) for w in (-1, 0, 1)] for u in np.linspace(0, 1, 8)], GOLD)

# ---- 光：右上からの日ざしと、空からの青い光 ----
kit.sky([(0.0, (0.42, 0.55, 0.78)), (0.5, (0.62, 0.76, 0.98)), (1.0, (0.55, 0.74, 1.0))], 0.75)
VIEWS = {
    # 目の位置（真ん中から見た向き）, 真ん中, レンズ, 大きさ, 日ざし
    'hero': ((34, -40, 1.5), (1.4, 0, 6.6), 46, (3400, 2880), (22, -30, 40)),
    'side': ((5, -70, 9), (0.6, 0, 6.6), 62, (2200, 1900), (26, -40, 44)),
    'away': ((-46, -34, 13), (0.4, 0, 6.0), 52, (2000, 1800), (40, -10, 26)),
}
eye, at, mm, size, sun = VIEWS[view]
lamp('SUN', 4.4, (1.0, 0.93, 0.80), sun, (0, 0, 4), 0.03)
scale = min(1, wide * 2 / size[0])
ink.lens(eye, at, mm, (round(size[0] * scale), round(size[1] * scale)))
raw = Path(bpy.app.tempdir) / 'ship.exr'
ink.film(raw, 64)
ink.draw(raw, out, wide, gain=1.22, brush=4 if wide > 700 else 3)
