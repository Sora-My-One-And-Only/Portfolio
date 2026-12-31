"""
ファイナルファンタジー VII の世界の、花の丘に突き立つ大剣（scripts/make-rebirth-hill.py が使う）。
x が幅、z が高さ、y が厚み。地面は z = 0。ねじで留めた当て板・二段のつば・革帯を巻いた柄まで、どれも形で作る。
丘の花の並びを変えないように、random は使わず、ここだけの乱数で決める。
"""
import math

import bpy
import numpy as np

from kit import bevel, mesh
from shapes import lathe

TOP, LOW, EDGE, BACK, THICK, TIP = 2.62, -0.30, -0.150, 0.215, 0.030, -0.300
AXIS, GRIP, LONG = -0.020, TOP + 0.20, 0.86
HOLES = (2.40, 2.13)
TAU = math.tau
RNG = np.random.default_rng(1997)


# ---- 質感 ----
def aged(name, colour, bright, dirt, rough, metal=1.0, near=0.030, bump=0.0):
    """古びた金属や革。くぼみには汚れがたまり、よく当たる角は、こすれて明るい"""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    b = nodes['Principled BSDF']

    def add(kind, inputs=None, out=0, **settings):
        node = nodes.new(f'ShaderNode{kind}')
        for key, value in settings.items():
            setattr(node, key, value)
        for key, value in (inputs or {}).items():
            slot = node.inputs[key]
            if isinstance(value, bpy.types.NodeSocket):
                links.new(value, slot)
            else:
                slot.default_value = value
        return node.outputs[out]

    def ramp(value, low, high, a=0.0, c=1.0):
        return add('MapRange', {0: value, 1: low, 2: high, 3: a, 4: c}, interpolation_type='SMOOTHSTEP')

    def mix(amount, a, c):
        node = nodes.new('ShaderNodeMix')
        node.data_type = 'RGBA'
        for slot, value in ((node.inputs['Factor'], amount), (node.inputs['A'], a), (node.inputs['B'], c)):
            if isinstance(value, bpy.types.NodeSocket):
                links.new(value, slot)
            else:
                slot.default_value = value
        return node.outputs['Result']
    at = add('TexCoord', out='Object')
    broad = add('TexNoise', {'Vector': at, 'Scale': 7.0, 'Detail': 3.0})
    deep = ramp(add('AmbientOcclusion', {'Distance': near}, 'AO', samples=12), 0.35, 0.95)
    horn = ramp(add('AmbientOcclusion', {'Distance': 0.010}, 'AO', samples=12, inside=True, only_local=True), 0.80, 0.50)
    colour_ = mix(ramp(broad, 0.35, 0.70), (*[c * 0.80 for c in colour], 1), (*colour, 1))
    links.new(mix(deep, (*dirt, 1), mix(horn, colour_, (*bright, 1))), b.inputs['Base Color'])
    links.new(ramp(deep, 0.0, 1.0, min(1, rough * 1.8), rough), b.inputs['Roughness'])
    b.inputs['Metallic'].default_value = metal
    if bump:
        fine = add('TexNoise', {'Vector': at, 'Scale': 38.0, 'Detail': 4.0})
        links.new(add('Bump', {'Strength': bump, 'Distance': 0.003, 'Height': fine}, 'Normal'), b.inputs['Normal'])
    return m


def cloud(across, along, wide, tall):
    """なめらかなむら（0〜1）"""
    grid = RNG.random((along + 2, across + 2))
    x, z = np.linspace(0, across, wide), np.linspace(0, along, tall)
    i, j = np.floor(x).astype(int), np.floor(z).astype(int)
    u, v = x - i, z - j
    u, v = u * u * (3 - 2 * u), (v * v * (3 - 2 * v))[:, None]
    top, low = grid[j][:, i] * (1 - u) + grid[j][:, i + 1] * u, grid[j + 1][:, i] * (1 - u) + grid[j + 1][:, i + 1] * u
    return top * (1 - v) + low * v


def steel():
    """刀身の色・つや・傷。1 画素が 1 mm の絵を、その場で作って貼る（右と左で、同じ絵を使う）"""
    wide, tall = round((BACK - TIP) * 1000), round((TOP - LOW) * 1000)
    x, z = TIP + (np.arange(wide) + 0.5) / 1000, LOW + (np.arange(tall) + 0.5) / 1000
    high, shine = np.zeros((tall, wide), np.float32), np.zeros((tall, wide), np.float32)

    def cut(cx, cz, turn, long, half, deep):
        """傷を 1 本。両端ほど浅く、片側に、押し出された縁が立つ"""
        reach = long / 2 + half * 4
        i = np.abs(x - cx) < reach * abs(math.cos(turn)) + half * 5
        j = np.abs(z - cz) < reach * abs(math.sin(turn)) + half * 5
        if not i.any() or not j.any():
            return
        X, Z = np.meshgrid(x[i] - cx, z[j] - cz)
        u, v = X * math.cos(turn) + Z * math.sin(turn), -X * math.sin(turn) + Z * math.cos(turn)
        fade = np.clip(1 - (np.abs(u) / (long / 2)) ** 2.5, 0, 1)
        spot = np.ix_(j, i)
        high[spot] += (-deep * np.exp(-(v / half) ** 2) + 0.45 * deep * np.exp(-((v - 1.9 * half) / half) ** 2)) * fade
        shine[spot] = np.maximum(shine[spot], fade * np.exp(-((v - 1.2 * half) / (1.3 * half)) ** 2) * min(1, deep))
    # ふだんの小傷は、刀身に沿って、浅く長く
    for _ in range(30):
        cut(RNG.uniform(EDGE, BACK), RNG.uniform(0.1, TOP), RNG.normal(1.42, 0.16), RNG.uniform(0.10, 0.42), RNG.uniform(0.0008, 0.0016), RNG.uniform(0.06, 0.22))
    # 斬り合いの跡：刃のほうから斜めに入る、大きな傷
    for cx, cz, turn, long, half, deep in ((0.00, 1.47, 0.62, 0.36, 0.0030, 0.8), (0.06, 1.405, 0.55, 0.20, 0.0018, 0.5), (0.05, 0.93, 0.74, 0.30, 0.0026, 0.7), (-0.06, 0.60, 0.48, 0.18, 0.0022, 0.6), (0.13, 1.10, -0.60, 0.14, 0.0018, 0.5)):
        cut(cx, cz, turn, long, half, deep)
    X = np.broadcast_to(x, (tall, wide))
    honed = np.clip((EDGE - 0.004 - X) / 0.004, 0, 1)
    # 刃の面は、鏡のように研いであるので、傷はごくわずか
    for _ in range(9):
        cut(RNG.uniform(TIP, EDGE), RNG.uniform(LOW, TOP), RNG.normal(0.35, 0.20), RNG.uniform(0.05, 0.11), RNG.uniform(0.0010, 0.0016), RNG.uniform(0.10, 0.25))
    stain = 0.42 * cloud(3, 6, wide, tall) + 0.33 * cloud(7, 15, wide, tall) + 0.25 * cloud(16, 26, wide, tall)
    stain = np.clip((stain - 0.30) / 0.42, 0, 1)
    # 溝のそばと、当て板の下は、磨ききれずに黒ずむ
    rim = np.exp(-np.abs(X - EDGE) / 0.018) * (X > EDGE) + np.exp(-np.clip(BACK - X, 0, 1) / 0.012)
    stain = np.clip(stain + 0.55 * rim, 0, 1) * (1 - honed)
    t = stain[..., None]
    colour = np.array([0.60, 0.645, 0.685]) * (1 - t) + np.array([0.29, 0.325, 0.36]) * t
    colour = colour * (1 - honed[..., None]) + np.array([0.80, 0.85, 0.89]) * honed[..., None]
    colour = colour + (np.array([0.88, 0.92, 0.95]) - colour) * shine[..., None] * 0.5
    rough = (0.25 + 0.20 * stain) * (1 - honed) + 0.17 * honed - 0.06 * shine
    m = bpy.data.materials.new('steel')
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    b = nodes['Principled BSDF']
    b.inputs['Metallic'].default_value = 1.0

    def picture(name, pixels, colours):
        image = bpy.data.images.new(name, wide, tall, float_buffer=True, alpha=False)
        image.colorspace_settings.name = 'Non-Color'
        full = np.ones((tall, wide, 4), np.float32)
        full[..., :3] = pixels if colours else pixels[..., None]
        image.pixels.foreach_set(full.ravel())
        node = nodes.new('ShaderNodeTexImage')
        node.image, node.interpolation, node.extension = image, 'Cubic', 'EXTEND'
        return node.outputs[0]
    links.new(picture('colour', colour, True), b.inputs['Base Color'])
    links.new(picture('rough', rough, False), b.inputs['Roughness'])
    relief = nodes.new('ShaderNodeBump')
    relief.inputs['Strength'].default_value, relief.inputs['Distance'].default_value = 1.0, 0.0022
    links.new(picture('high', high, False), relief.inputs['Height'])
    links.new(relief.outputs[0], b.inputs['Normal'])
    return m


# ---- 形 ----
def blade(mat):
    """刀身。背は角を落とし、刃との境に溝を通し、刃先は所々欠けている"""
    front = [(BACK, -0.016), (BACK - 0.014, -THICK), (EDGE + 0.012, -THICK), (EDGE + 0.006, -0.0250), (EDGE - 0.002, -0.0250), (EDGE - 0.008, -0.0285), (TIP + 0.056, -0.0120), (TIP + 0.030, -0.0070), (TIP + 0.015, -0.0042), (TIP, -0.0004)]
    loop = np.array(front + [(x, -y) for x, y in reversed(front)])
    n, rows = len(loop), 900
    z = np.linspace(LOW, TOP, rows)
    bite = np.zeros(rows)
    for at, half, deep in ((1.74, 0.030, 0.019), (1.41, 0.013, 0.010), (1.35, 0.018, 0.012), (1.05, 0.042, 0.024), (0.86, 0.012, 0.009), (0.63, 0.026, 0.016), (0.47, 0.014, 0.010), (2.06, 0.016, 0.009), (2.30, 0.010, 0.006)):
        # 片側は急に、もう片側はゆるく欠ける
        t = (z - at) / half
        bite = np.maximum(bite, deep * np.clip(1 - np.where(t < 0, -t * 1.9, t), 0, 1) ** 0.8)
    spots = np.zeros((rows, n, 3))
    spots[..., 0], spots[..., 1], spots[..., 2] = loop[:, 0], loop[:, 1], z[:, None]
    # 欠けは、刃先の近くだけを動かす（刃の面ぜんぶが波打って見えないように）
    for back, much in ((0, 1.0), (1, 0.85), (2, 0.35)):
        spots[:, [len(front) - 1 - back, len(front) + back], 0] += bite[:, None] * much
    faces = [(k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i) for k in range(rows - 1) for i in range(n)]
    drills = []
    made = mesh('blade', spots.reshape(-1, 3).tolist(), faces + [tuple(reversed(range(n))), tuple(range((rows - 1) * n, rows * n))], [mat])
    # 絵は、正面から見た場所で貼る
    where = made.data.uv_layers.new(name='front')
    corner = np.zeros(len(made.data.loops), np.int32)
    made.data.loops.foreach_get('vertex_index', corner)
    flat = spots.reshape(-1, 3)[corner]
    where.data.foreach_set('uv', np.stack([(flat[:, 0] - TIP) / (BACK - TIP), (flat[:, 2] - LOW) / (TOP - LOW)], 1).astype(np.float32).ravel())
    # 向こうが見える、2 つの穴
    for z in HOLES:
        drill = lathe('drill', [(0.0, -0.1), (0.069, -0.1), (0.069, 0.1), (0.0, 0.1)], mat, 96, smooth=False)
        drill.rotation_euler, drill.location = (math.pi / 2, 0, 0), (0.060, 0, z)
        drill.hide_render = True
        hole = made.modifiers.new('hole', 'BOOLEAN')
        hole.object, hole.solver = drill, 'EXACT'
        drills.append(drill)
    return made, drills


def cutout(name, outline, half, mat, soft=0.004, holes=()):
    """正面から見た輪郭（x, z）を、厚み half の両側へ押し出す"""
    data = bpy.data.curves.new(name, 'CURVE')
    data.dimensions, data.fill_mode, data.extrude, data.bevel_depth, data.bevel_resolution, data.offset = '2D', 'BOTH', half - soft, soft, 2, -soft
    for points in (outline, *holes):
        line = data.splines.new('POLY')
        line.points.add(len(points) - 1)
        for p, (x, z) in zip(line.points, points):
            p.co = (x, z, 0, 1)
        line.use_cyclic_u = True
    made = bpy.data.objects.new(name, data)
    data.materials.append(mat)
    made.rotation_euler = (math.pi / 2, 0, 0)
    bpy.context.scene.collection.objects.link(made)
    return made


def round_(x, z, r, sides=64):
    return [(x + r * math.cos(TAU * i / sides), z + r * math.sin(TAU * i / sides)) for i in range(sides)]


def facing(name, profile, x, z, mats, sides=64, smooth=True):
    """正面（-y）と裏へ向けて、回した形を 1 つずつ置く"""
    made = []
    for side in (-1, 1):
        one = lathe(name, profile, mats, sides, smooth=smooth)
        one.rotation_euler, one.location = (math.pi / 2 * -side, 0, 0), (x, 0, z)
        made.append(one)
    return made


def bolt(x, z, y, r, mat, dark):
    """六角の穴の開いた、丸い頭のねじ"""
    made = facing('bolt', [(r * 1.25, y - 0.004), (r * 1.25, y + 0.002), (r * 1.16, y + 0.004), (r, y + 0.004), (r, y + r * 0.42), (r * 0.90, y + r * 0.56), (r * 0.56, y + r * 0.62), (0.0, y + r * 0.62)], x, z, mat, 48)
    return made + facing('socket', [(r * 0.50, y + r * 0.60), (r * 0.50, y + r * 0.635), (0.0, y + r * 0.635)], x, z, dark, 6, False)


def strap(mat):
    """柄に巻いた革帯。上の段の下の縁が、下の段の上にかぶさる"""
    turns, sides = 15.5, 56
    pitch = LONG / turns
    # 帯の断面：上の縁（下にもぐる）から、下の縁（上にかぶさる）まで。（高さ, 太さ）
    section = [(0.62, -0.004), (0.34, 0.0015), (0.0, 0.0050), (-0.34, 0.0076), (-0.52, 0.0080), (-0.58, 0.0068), (-0.60, 0.0040), (-0.60, -0.003)]
    verts, count = [], round(turns * sides) + 1
    for i in range(count):
        t = i / sides
        a, s = TAU * t, t / turns
        swell = 0.0495 * (1 + 0.075 * math.sin(math.pi * s)) + 0.0006 * math.sin(a * 2.0 + 1.3 * t)
        for high, out in section:
            r = swell + out
            verts.append((AXIS + r * math.cos(a), r * 0.84 * math.sin(a), min(GRIP + LONG, max(GRIP, GRIP + pitch * t + high * pitch))))
    n = len(section)
    faces = [(i * n + k, (i + 1) * n + k, (i + 1) * n + k + 1, i * n + k + 1) for i in range(count - 1) for k in range(n - 1)]
    made = mesh('strap', verts, [face[::-1] for face in faces], [mat], smooth=True)
    core = lathe('core', [(0.047, GRIP - 0.01), (0.047, GRIP + LONG + 0.01)], mat, 40, (AXIS, 0, 0))
    core.scale[1] = 0.84
    return [made, core]


def emblem(mat):
    """当て板に留めた、うさぎの印"""
    made = []
    x, z, y = 0.032, 1.925, 0.0385
    for cx, cz, rx, rz, turn in ((0, 0, 0.030, 0.026, 0), (-0.016, 0.045, 0.0095, 0.031, 0.16), (0.016, 0.045, 0.0095, 0.031, -0.16)):
        c, s = math.cos(turn), math.sin(turn)
        outline = [(x + cx + rx * math.cos(a) * c - rz * math.sin(a) * s, z + cz + rx * math.cos(a) * s + rz * math.sin(a) * c) for a in (TAU * i / 40 for i in range(40))]
        made.append(cutout('emblem', outline, y + 0.004, mat, 0.0024))
    return made


def sword():
    """大剣のぜんぶの部品。向きと場所は、呼ぶ側が、親にまとめて決める"""
    blade_steel = steel()
    dark = aged('dark steel', (0.110, 0.124, 0.142), (0.50, 0.54, 0.58), (0.018, 0.020, 0.023), 0.32)
    inner = aged('plate steel', (0.175, 0.200, 0.228), (0.58, 0.62, 0.66), (0.028, 0.032, 0.037), 0.33)
    brass = aged('brass', (0.560, 0.360, 0.115), (0.93, 0.72, 0.34), (0.060, 0.034, 0.014), 0.30, bump=0.05)
    black = aged('black', (0.030, 0.032, 0.036), (0.18, 0.19, 0.20), (0.006, 0.006, 0.007), 0.45)
    leather = aged('leather', (0.165, 0.034, 0.026), (0.42, 0.130, 0.080), (0.022, 0.007, 0.006), 0.55, 0.0, near=0.016, bump=0.22)
    body, drills = blade(blade_steel)
    parts = [body, *drills]

    # 当て板：暗い鋼の縁の中に、明るい板をはめ、ねじで留める。下の端は、斜めに切る
    x0, x1 = EDGE + 0.020, BACK - 0.018
    outline = [(x0, TOP + 0.02), (x0, 1.900), (x0 + 0.055, 1.812), (x1 - 0.030, 1.752), (x1, 1.790), (x1, TOP + 0.02)]
    panel = [(x0 + 0.021, TOP + 0.02), (x0 + 0.021, 1.910), (x0 + 0.066, 1.838), (x1 - 0.036, 1.782), (x1 - 0.021, 1.800), (x1 - 0.021, TOP + 0.02)]
    parts.append(cutout('border', outline, 0.0365, dark, 0.004, [round_(0.060, z, 0.070) for z in HOLES]))
    parts.append(cutout('panel', panel, 0.0385, inner, 0.0022, [round_(0.060, z, 0.074) for z in HOLES]))
    for x, z in ((x0 + 0.044, 2.555), (x1 - 0.044, 2.555), (x0 + 0.044, 2.265), (x1 - 0.040, 1.985), (x0 + 0.056, 1.900), (x1 - 0.052, 1.835)):
        parts += bolt(x, z, 0.0385, 0.0115, dark, black)
    parts += emblem(brass)
    # 穴の縁：真鍮の輪と、宝玉をつかむ、3 つの小さな爪
    for z in HOLES:
        parts += facing('socket ring', [(0.064, 0.0), (0.064, 0.040), (0.0665, 0.0465), (0.074, 0.0485), (0.081, 0.0465), (0.0845, 0.0410), (0.0845, 0.034)], 0.060, z, brass, 96)
        for k in range(3):
            a = TAU * k / 3 + math.pi / 2
            claw = mesh('claw', [(-0.010, -0.047, 0.052), (0.010, -0.047, 0.052), (0.010, 0.047, 0.052), (-0.010, 0.047, 0.052), (-0.013, -0.0515, 0.079), (0.013, -0.0515, 0.079), (0.013, 0.0515, 0.079), (-0.013, 0.0515, 0.079)],
                        [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], [brass])
            bevel(claw, 0.003)
            claw.rotation_euler, claw.location = (0, a, 0), (0.060, 0, z)
            parts.append(claw)

    # つば：真鍮の板 2 枚で、暗い帯をはさむ。両端は、角を落とした大きな留め金
    middle = (EDGE + BACK) / 2 - 0.074
    parts.append(cutout('guard low', [(-0.335, TOP - 0.012), (0.250, TOP - 0.012), (0.250, TOP + 0.028), (-0.335, TOP + 0.028)], 0.074, brass, 0.005))
    parts.append(cutout('guard band', [(-0.330, TOP + 0.020), (0.245, TOP + 0.020), (0.245, TOP + 0.082), (-0.330, TOP + 0.082)], 0.062, black, 0.002))
    parts.append(cutout('guard high', [(-0.335, TOP + 0.074), (0.250, TOP + 0.074), (0.250, TOP + 0.104), (0.135, TOP + 0.112), (0.092, TOP + 0.138), (-0.132, TOP + 0.138), (-0.180, TOP + 0.112), (-0.335, TOP + 0.104)], 0.071, brass, 0.005))
    for x in (-0.224, -0.137, 0.052, 0.139):
        parts += bolt(x, TOP + 0.051, 0.062, 0.0145, dark, black)
    parts.append(cutout('guard heart', [(middle - 0.040, TOP + 0.024), (middle + 0.040, TOP + 0.024), (middle + 0.054, TOP + 0.051), (middle + 0.040, TOP + 0.078), (middle - 0.040, TOP + 0.078), (middle - 0.054, TOP + 0.051)], 0.076, brass, 0.006))
    for side, x in ((-1, -0.335), (1, 0.250)):
        out = lambda d: x + side * d
        cap = [(out(-0.046), TOP - 0.022), (out(0.014), TOP - 0.022), (out(0.034), TOP + 0.002), (out(0.034), TOP + 0.092), (out(0.010), TOP + 0.120), (out(-0.046), TOP + 0.120)]
        parts.append(cutout('guard cap', cap if side > 0 else cap[::-1], 0.084, brass, 0.007))
        parts += bolt(out(-0.006), TOP + 0.049, 0.084, 0.020, dark, black)

    # 首：つばの上の台と、暗い輪
    parts.append(cutout('neck', [(AXIS - 0.086, TOP + 0.130), (AXIS + 0.086, TOP + 0.130), (AXIS + 0.080, TOP + 0.160), (AXIS - 0.080, TOP + 0.160)], 0.060, brass, 0.006))
    for z0, flip in ((GRIP - 0.046, 1), (GRIP + LONG + 0.040, -1)):
        for one, mat in (([(0.050, 0.000), (0.071, 0.000), (0.074, 0.004), (0.074, 0.014), (0.071, 0.018), (0.050, 0.018)], black), ([(0.050, 0.017), (0.067, 0.017), (0.070, 0.022), (0.068, 0.032), (0.0655, 0.035), (0.0655, 0.040), (0.068, 0.043), (0.066, 0.054), (0.060, 0.058), (0.050, 0.058)], brass)):
            turned = lathe('ferrule', [(r, z0 + flip * z) for r, z in one][::flip], mat, 72, (AXIS, 0, 0))
            turned.scale[1] = 0.86
            parts.append(turned)
    parts += strap(leather)

    # 柄頭：上へ広がってから、また細くなる重し
    base = GRIP + LONG + 0.034
    parts.append(cutout('pommel', [(AXIS + dx, base + dz) for dx, dz in ((-0.060, 0.0), (0.060, 0.0), (0.084, 0.030), (0.084, 0.074), (0.062, 0.100), (-0.062, 0.100), (-0.084, 0.074), (-0.084, 0.030))], 0.062, brass, 0.007))
    parts.append(cutout('pommel cap', [(AXIS + dx, base + dz) for dx, dz in ((-0.046, 0.094), (0.046, 0.094), (0.038, 0.118), (-0.038, 0.118))], 0.044, dark, 0.005))
    parts += bolt(AXIS, base + 0.052, 0.062, 0.021, dark, black)
    return parts
