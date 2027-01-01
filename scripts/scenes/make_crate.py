"""
Portal 2 の世界の、兔の印の箱と、その箱がのる床の大きなボタン。長さは m、足もとが原点。
箱の角の当てものは、面の真ん中の丸い札に沿って、丸くえぐる。ボタンの赤いふたは、サイトの側で沈むので、台とは別に書き出す。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/make_crate.py -- [crate button button_cap]
できたら: node scripts/pack-models.mjs portal crate button button_cap
"""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).parent))
from kit import arguments, bevel, mesh, slab, start  # noqa: E402
from coats import Suite, coat, coated, glow  # noqa: E402
from make_lab import oval, place, plate  # noqa: E402
from panels import bolt, panel, rolled, turned  # noqa: E402

TAU = math.tau
# 箱の半分の大きさ・当てものの内側の面・札の輪の外の半径
HALF, INNER, DISC = 0.525, 0.215, 0.338


def settle(obj):
    """仕上げを確定させる（くり抜きの道具を片づけてから、写しを作るため）"""
    bpy.context.view_layer.update()
    made = bpy.data.meshes.new_from_object(obj.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    obj.modifiers.clear()
    obj.data = made
    return obj


def carve(obj, *tools):
    for one in tools:
        m = obj.modifiers.new('cut', 'BOOLEAN')
        m.operation, m.object, m.solver = 'DIFFERENCE', one, 'EXACT'
    settle(obj)
    for one in tools:
        bpy.data.objects.remove(one)
    return obj


def prism(outline, z0, z1, mat):
    """平らな輪郭（x・y）を、z0 から z1 まで立てた柱"""
    n = len(outline)
    verts = [(x, y, z) for z in (z0, z1) for x, y in outline]
    made = mesh('prism', verts, [tuple(reversed(range(n))), tuple(range(n, 2 * n))] + [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)], [mat])
    made.data.update()
    if sum(x0 * y1 - x1 * y0 for (x0, y0), (x1, y1) in zip(outline, outline[1:] + outline[:1])) < 0:
        made.data.flip_normals()
    return made


def corner(gap, soft, parts=6):
    """当てものの 1 つの面の輪郭。外のふちから gap だけ内側。内の角は、札の輪に沿って丸くえぐれる"""
    lo, hi, r = INNER + gap, HALF - gap, DISC + 0.018 + gap
    out = [(math.sqrt(r * r - lo * lo), lo)] if lo < r else [(lo, lo)]
    a0, a1 = math.asin(lo / r), math.acos(lo / r)
    out = [(r * math.cos(a0 + (a1 - a0) * i / parts), r * math.sin(a0 + (a1 - a0) * i / parts)) for i in range(parts + 1)]
    out += [(lo, hi - soft)] + [(lo + soft * (1 - math.cos(t)), hi - soft * (1 - math.sin(t))) for t in (math.pi / 6, math.pi / 3, math.pi / 2)]
    out += [(hi - soft + soft * math.sin(t), hi - soft + soft * math.cos(t)) for t in (0, math.pi / 6, math.pi / 3, math.pi / 2)]
    return out + [(hi - soft * (1 - math.sin(t)), lo + soft * (1 - math.cos(t))) for t in (math.pi / 2, math.pi / 3, math.pi / 6, 0)]


AXES = [Matrix(((1, 0, 0), (0, 1, 0), (0, 0, 1))), Matrix(((0, 0, 1), (1, 0, 0), (0, 1, 0))), Matrix(((0, 1, 0), (0, 0, 1), (1, 0, 0)))]


def pad(pale, inlay, metal, dark):
    """角の当てもの 1 つ（+x +y +z の角）：札に沿ってえぐった塊に、3 つの面それぞれ、くぼんだ板とねじ"""
    body = slab('pad', (INNER,) * 3, (HALF,) * 3, pale, 0)
    bevel(body, 0.034, 4)
    settle(body)
    carve(body, *[place_axis(prism([(math.cos(i / 44 * TAU) * (DISC + 0.018), math.sin(i / 44 * TAU) * (DISC + 0.018)) for i in range(44)], 0.392, 0.6, pale), axis) for axis in AXES])
    m = body.modifiers.new('rim', 'BEVEL')
    m.width, m.segments, m.limit_method, m.angle_limit = 0.007, 2, 'ANGLE', math.radians(50)
    settle(body)
    carve(body, *[place_axis(prism(corner(0.036, 0.020), HALF - 0.010, 0.6, inlay), axis) for axis in AXES])
    m = body.modifiers.new('lip', 'BEVEL')
    m.width, m.segments, m.limit_method, m.angle_limit = 0.0028, 2, 'ANGLE', math.radians(55)
    settle(body)
    parts = [body]
    for axis in AXES:
        plate_ = prism(corner(0.047, 0.014), HALF - 0.016, HALF - 0.0045, inlay)
        bevel(plate_, 0.0025, 2)
        parts.append(place_axis(plate_, axis))
        before = set(bpy.data.objects)
        bolt((HALF - 0.078, HALF - 0.078, HALF - 0.0045), (0, 0, 1), 0.0125, metal, dark, 0.0035, 0.5)
        parts += [place_axis(one, axis) for one in bpy.data.objects if one not in before]
    return parts


def place_axis(obj, axis):
    obj.matrix_world = axis.to_4x4() @ obj.matrix_world
    return obj


def repeated(parts, turns):
    """同じ部品を、向きを変えて並べる"""
    for turn in turns:
        for one in parts:
            new = bpy.data.objects.new(one.name, one.data)
            for old in one.modifiers:
                m = new.modifiers.new(old.name, old.type)
                m.width, m.segments, m.limit_method = old.width, old.segments, old.limit_method
            new.matrix_world = turn @ one.matrix_world
            bpy.context.scene.collection.objects.link(new)
    for one in parts:
        bpy.data.objects.remove(one)


def face(rose, lit, cream, ink, metal, dark):
    """1 つの面：札の輪・薄紅の輪・兔の顔・四方へ伸びる支え。正面（-y）に作る"""
    front = (0, 0, 0)
    turned('ring', [(DISC, 0.40), (DISC, 0.474), (DISC - 0.004, 0.480), (0.322, 0.484), (0.316, 0.480), (0.316, 0.40)], metal, front, sides=44)
    turned('rose', [(0.311, 0.42), (0.311, 0.486), (0.305, 0.4935), (0.294, 0.4965), (0.278, 0.4965), (0.267, 0.4935), (0.261, 0.486), (0.261, 0.42)], rose, front, sides=44)
    turned('gutter', [(0.317, 0.462), (0.260, 0.462)], dark, front, sides=32)
    turned('disc', [(0.257, 0.44), (0.257, 0.466), (0.253, 0.471), (0.232, 0.4735), (0.229, 0.4715), (0.224, 0.4715), (0.221, 0.4745), (0.12, 0.4775), (0, 0.479)], cream, front, sides=44)
    for i in range(12):
        a = (i + 0.5) / 12 * TAU
        bolt((math.cos(a) * 0.3275, -0.4818, math.sin(a) * 0.3275), (0, -1, 0), 0.0052, metal, dark, 0.0016, a, 8)
    # 兔の顔：片方の耳は立ち、片方は垂れる。目は、ボタンを縫いとめた ×
    at = lambda one: place(one, (0, -0.4765, -0.030))
    for outline, deep in ((oval(0.120, 0.094, (0, -0.030), 0, 2.5, 36), 0.016), (oval(0.036, 0.100, (0.068, 0.115), -16, 2.3, 26), 0.013), (oval(0.036, 0.092, (-0.128, 0.040), -28, 2.3, 26), 0.013)):
        relief = at(plate('hare', outline, deep, ink, 0))
        bevel(relief, 0.0045, 2)
    for x in (-0.050, 0.050):
        turned('button', [(0.0300, 0.0), (0.0300, 0.0025), (0.0285, 0.0042), (0.0245, 0.0042), (0.0225, 0.0025), (0, 0.0025)], cream if x < 0 else lit, (x, -0.4925, -0.054), sides=22)
        for tilt in (45, -45):
            at(place(plate('thread', oval(0.0048, 0.0215, (0, 0), tilt, 4, 14), 0.0055, ink, 0), (x, -0.0165, -0.024)))
    # 札から、ふちの金具へ伸びる支えと、その中を走る薄紅の明かり
    for turn in range(4):
        spin = Matrix.Rotation(turn * math.pi / 2, 4, 'Y')
        arm = slab('arm', (-0.058, -0.470, 0.322), (0.058, -0.40, 0.42), metal, 0)
        bevel(arm, 0.010, 3)
        line = slab('line', (-0.012, -0.4735, 0.335), (0.012, -0.46, 0.392), lit, 0.003)
        for one in (arm, line):
            one.matrix_world = spin @ one.matrix_world


def crate():
    suite = Suite(0.020, wear=0.62, dust=0.18)
    pale, inlay, metal, dark = suite.white('pads'), suite.white('inlay', light=0.56, much=0.45), suite.steel(tint=(0.40, 0.42, 0.45)), suite.black()
    inner = suite.dyed('core', (0.13, 0.14, 0.15))
    rose, ink, cream = suite.dyed('rose', (0.80, 0.27, 0.40)), suite.print_('ink', (0.050, 0.055, 0.070)), suite.white('cream', kind='s3-enamel', light=0.80, much=0.3)
    lit = coat('RoseLight', glow, colour=(0.90, 0.144, 0.306))
    up = Matrix.Translation((0, 0, HALF))
    bevel(place(slab('core', (-0.430,) * 3, (0.430,) * 3, inner, 0), (0, 0, HALF)), 0.03)
    repeated(pad(pale, inlay, metal, dark), [up @ Matrix.Diagonal((x, y, z, 1)) for x in (-1, 1) for y in (-1, 1) for z in (-1, 1)])
    # 角と角の間の金具：外の角を落とした柱に、溝と、薄紅の明かり
    lo, hi, cut = 0.352, 0.494, 0.050
    bar = prism([(lo, lo), (hi, lo), (hi, hi - cut), (hi - cut, hi), (lo, hi)], -0.199, 0.199, metal)
    bevel(bar, 0.009, 3)
    parts = [bar]
    for flat in (False, True):
        one = slab('plate', (0.388, hi - 0.004, -0.150), (hi - cut - 0.010, hi + 0.0045, 0.150), inlay, 0)
        bevel(one, 0.004, 2)
        if flat:
            one.matrix_world = Matrix(((0, 1, 0, 0), (1, 0, 0, 0), (0, 0, 1, 0), (0, 0, 0, 1)))
        parts.append(one)
    edge = hi - cut / 2
    seat = Matrix.Translation((edge, edge, 0)) @ Matrix.Rotation(-math.pi / 4, 4, 'Z')
    for z0, z1, wide, deep, mat in ((-0.172, 0.172, 0.0165, 0.0035, dark), (-0.160, 0.160, 0.0085, 0.0062, lit)):
        one = slab('strip', (-wide, -0.012, z0), (wide, deep, z1), mat, 0.002)
        one.matrix_world = seat
        parts.append(one)
    repeated(parts, [up @ axis.to_4x4() @ Matrix.Diagonal((x, y, 1, 1)) for axis in AXES for x in (-1, 1) for y in (-1, 1)])
    # 6 つの面
    before = set(bpy.data.objects)
    face(rose, lit, cream, ink, metal, dark)
    turns = [Matrix.Rotation(math.radians(a), 4, 'Z') for a in (0, 90, 180, 270)] + [Matrix.Rotation(math.radians(a), 4, 'X') for a in (-90, 90)]
    repeated([one for one in bpy.data.objects if one not in before], [up @ one for one in turns])


def wedge(name, r0, r1, a0, a1, high, mat, **more):
    """輪を切り分けた 1 枚の板。high(r) は、その半径での高さ"""
    middle, long = (a0 + a1) / 2, (r1 - r0) / 2
    mean = (r0 + r1) / 2

    def spot(u, v, h):
        r, a = mean + v, middle + u / mean
        e = 1e-3
        slope = (high(r + e) - high(r - e)) / (2 * e)
        k = 1 / math.hypot(1, slope)
        r -= h * slope * k
        return (math.cos(a) * r, math.sin(a) * r, high(r) + h * k)
    return panel(name, spot, (a1 - a0) / 2 * mean, long, mat, **more)


def button():
    """床のボタンの台：8 つに分かれた白い斜めの板・そのすき間の黒い台・赤いふたの受け口・小さな明かり"""
    suite = Suite(0.026, wear=0.55, dust=0.22)
    pale, metal, dark, inlay = suite.white(), suite.steel(), suite.black(much=0.15), suite.white('inlay', light=0.50)
    # 明かりは白く焼いておき、青から橙への色は、サイトの側で付ける
    lit = coat('PadLight', glow)
    turned('foot', [(0, 0.0), (1.335, 0.0), (1.345, 0.010), (1.335, 0.026), (1.275, 0.050), (1.10, 0.128), (1.015, 0.132), (0.985, 0.108), (0.975, 0.050), (0, 0.050)], dark, (0, 0, 0), (0, 0, 1), 96)
    slope = lambda r: 0.020 + 0.142 * (1 - ((max(1.02, r) - 1.02) / 0.32) ** 1.7) ** 0.9 if r < 1.338 else 0.020
    for i in range(8):
        a = (i + 0.5) / 8 * TAU
        half = TAU / 16 - 0.016
        wedge('shell', 1.030, 1.325, a - half, a + half, slope, pale, thick=0.030, r=0.030, soft=0.008, long=(16, 5), corner=5, rings=6)
        for s in (-1, 1):
            b = a + s * (half - 0.055)
            for r in (1.075, 1.270):
                k = (slope(r + 0.01) - slope(r - 0.01)) / 0.02
                bolt((math.cos(b) * r, math.sin(b) * r, slope(r)), (-math.cos(b) * k, -math.sin(b) * k, 1), 0.0125, metal, dark, 0.003, b)
        # 板の真ん中の、くぼんで見える細長い明かり
        wedge('gate', 1.140, 1.196, a - 0.115, a + 0.115, lambda r: slope(r) + 0.0015, dark, thick=0.012, r=0.020, soft=0.003, long=(8, 2), corner=4, rings=3)
        wedge('lit', 1.156, 1.180, a - 0.092, a + 0.092, lambda r: slope(r) + 0.0040, lit, thick=0.006, r=0.012, soft=0.002, long=(8, 1), corner=4, rings=2)
    # 赤いふたを受ける、金属の輪と、その内側の蛇腹
    turned('rim', rolled(1.022, 0.095, 0.176, 0.012, 4, 0.944), metal, (0, 0, 0), (0, 0, 1), 96)
    for i in range(24):
        a = i / 24 * TAU
        bolt((math.cos(a) * 0.984, math.sin(a) * 0.984, 0.176), (0, 0, 1), 0.0105, inlay, dark, 0.0028, a)
    turned('well', [(0.944, 0.150), (0.932, 0.128), (0.946, 0.112), (0.932, 0.094), (0.946, 0.078), (0.930, 0.060), (0, 0.055)], dark, (0, 0, 0), (0, 0, 1), 72)


def button_cap():
    """赤いふた：低い丸み・同心の溝・真ん中の兔の印"""
    suite = Suite(0.026, wear=0.6, dust=0.25)
    # 箱がのるたびにこすれて、赤は少し白っぽく、角は下塗りまで減っている
    red, deep = suite.dyed('red', (0.60, 0.020, 0.014), rub=0.30), suite.dyed('deep', (0.34, 0.012, 0.009), much=0.2)
    dark, metal = suite.black(), suite.steel()
    dome = lambda r: 0.205 - 0.032 * (r / 0.90) ** 2.4
    line = [(0.918, 0.0), (0.918, 0.138), (0.913, 0.155), (0.900, 0.167), (0.880, dome(0.880))]
    for r in (0.760, 0.560):
        line += [(r + 0.016, dome(r + 0.016)), (r + 0.010, dome(r) - 0.004), (r + 0.007, dome(r) - 0.013), (r - 0.007, dome(r) - 0.013), (r - 0.010, dome(r) - 0.004), (r - 0.016, dome(r - 0.016))]
        line += [(r - 0.08, dome(r - 0.08))]
    line += [(0.30, dome(0.30)), (0.15, dome(0.15)), (0, dome(0))]
    turned('cap', line, red, (0, 0, 0), (0, 0, 1), 96)
    turned('skirt', rolled(0.926, 0.012, 0.040, 0.004, 2, 0.90), metal, (0, 0, 0), (0, 0, 1), 72)
    for i in range(6):
        a = (i + 0.5) / 6 * TAU
        bolt((math.cos(a) * 0.660, math.sin(a) * 0.660, dome(0.660)), (math.cos(a) * 0.12, math.sin(a) * 0.12, 1), 0.016, deep, dark, 0.004, a)
    # 兔の印を、ふたの上へ浮かせる（面に沿わせるほど丸くないので、平らなまま置く）
    for outline in (oval(0.190, 0.150, (0, -0.050), 0, 2.5, 44), oval(0.056, 0.160, (0.108, 0.182), -16, 2.3, 32), oval(0.056, 0.146, (-0.204, 0.062), -28, 2.3, 32)):
        one = prism(outline, 0.180, 0.2120, deep)
        bevel(one, 0.005, 2)


# 名前ごとの：作り方・絵の大きさ・欠ける角の幅（m）・撮る向き
MAKERS = {
    'crate': (crate, 1536, 0.017, ((28, 16), (215, 24), (0, 0))), 'button': (button, 1024, 0.025, ((20, 28), (10, 60))), 'button_cap': (button_cap, 1024, 0.022, ((0, 34),)),
}
if __name__ == '__main__':
    for name in arguments() or MAKERS:
        start()
        make, size, near, views = MAKERS[name]
        coated(name, make, size, near, views, shade=0.6, far=0.25)
