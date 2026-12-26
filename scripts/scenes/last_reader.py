"""
The Last of Us の世界の、だじゃれの本を読む、うさぎの縫いぐるみ。くたびれた長い毛・ボタンの目・縫った口・垂れた耳。
頭の横から、標志と同じ、だいだい色のきのこが生えている。

長さは m。座っている所が原点、うさぎは -y（こちら）を向く。左右は、うさぎから見て、左が +x。
頭・耳・腕・本・めくれるページは、別の部品のまま書き出し、サイトの側（lib/stage/last/reader.ts）が、同じ数を使って動かす。
耳は、まっすぐ上へ伸ばした姿で作り、垂らすのはシェーダー。

使い方: SHOTS=<絵の置き場所> blender -b --factory-startup -P scripts/scenes/last_reader.py --
できたら: node scripts/pack-models.mjs last reader
"""
import math
import os
import sys
from pathlib import Path

import bmesh
import bpy
import numpy as np
from mathutils import Matrix, Vector

sys.path.insert(0, str(Path(__file__).parent))
from cloth import thin  # noqa: E402
from craft import OWN, QUICK, look, pick, pipe, ship, unwrap  # noqa: E402
from kit import mesh, start  # noqa: E402
from last_plush import PARTS, SOLE, paint  # noqa: E402
from paintwork import dress, maps, rise, tile  # noqa: E402
from sculpt import Clay, between, colours, ease, points, turned  # noqa: E402

SIZE = 2048
V = 0.0032 if QUICK else 0.0016
# 首・耳の付け根・肩（左。右は写す）・本の背の下の端
NECK, EAR, ARM, SPOT = (0, 0, 0.160), (0.052, 0.006, 0.283), (0.050, -0.004, 0.140), (0, -0.112, 0.070)
# 本：1 ページの幅・高さ・背の幅（make-last-book.py と同じ）・片側の紙の厚み・開いた角度（度）
WIDE, TALL, SPINE, THICK, OPEN = 0.092, 0.135, 0.014, 0.0062, 11
rng = np.random.default_rng(5)


def tagged(obj, part, u=0.0, v=0.0):
    """点ごとに、部品の種類（PARTS の番号）と、塗るときに使う数を 2 つ持たせる"""
    n = len(obj.data.vertices)
    held = np.zeros((n, 3), np.float32)
    held[:, 0], held[:, 1], held[:, 2] = PARTS.index(part) / 16, u, v
    colours(obj, 'part', held)
    return obj


def slim(clay, name, faces):
    made = clay.smooth(1).whole(name)
    thin(made, faces // 3 if QUICK else faces)
    made.data.polygons.foreach_set('use_smooth', np.ones(len(made.data.polygons), bool))
    return tagged(made, 'fur')


def onto(obj, x, z, lift=0.0):
    """正面（-y）から見て（x, z）の所の、表面の点と、面の向き"""
    hit, at, up, _ = obj.ray_cast((x, -1, z), (0, 1, 0))
    assert hit, (x, z)
    return at + up * lift, up


def thread(points_, part='dark', thick=0.0010, sides=5):
    n = len(points_)
    made = pipe('thread', points_, [thick * (0.55 if k in (0, n - 1) else 1) for k in range(n)], None, sides)
    return tagged(made, part, np.repeat(np.linspace(0, 1, n), sides) if len(made.data.vertices) == n * sides else 0)


def button(at, up, r=0.0142):
    """皿のようにくぼんだ、4 つ穴のボタンと、× の縫い目"""
    side = Vector((1, 0, 0)) - up * up.x
    side.normalize()
    tall = up.cross(side)
    place = lambda a, d, h: at + side * math.cos(a) * d + tall * math.sin(a) * d + up * h
    rows = [(0.0, 0.0024), (0.45, 0.0024), (0.58, 0.0030), (0.72, 0.0046), (0.86, 0.0051), (0.96, 0.0042), (1.0, 0.0026), (0.97, 0.0008), (0.90, -0.0010)]
    n = 30
    verts = [place(math.tau * k / n, d * r, h) for d, h in rows for k in range(n)]
    faces = [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(len(rows) - 1) for k in range(n)]
    disc = tagged(mesh('button', verts, [f[::-1] for f in faces], [], smooth=True), 'button', np.repeat([d for d, _ in rows], n))
    cross = [thread([place(a, d * r, h) for d, h in ((-0.62, 0.0018), (-0.40, 0.0036), (0, 0.0042), (0.40, 0.0036), (0.62, 0.0018))], 'pale', 0.0015, 6) for a in (math.radians(52), math.radians(128))]
    return [disc, *cross]


def bracket(at, out, r, seed):
    """幹に生える、棚のようなきのこ 1 枚。u は、付け根から縁まで（0〜1）、v は、上の面（1）か、裏（0）か。だいだいの上の面が見えるよう、前へ垂れている"""
    made = np.random.default_rng(seed)
    out = Vector((out[0], out[1], -0.62 * math.hypot(out[0], out[1]))).normalized()
    up = Vector((0, -0.3, 1)).normalized()
    side = up.cross(out).normalized()
    up = out.cross(side)
    wave, beat = made.uniform(0.04, 0.09, 3), made.uniform(0, 6, 3)
    rows = [(0.02, 0.30, 1), (0.25, 0.27, 1), (0.45, 0.25, 1), (0.62, 0.20, 1), (0.78, 0.17, 1), (0.90, 0.10, 1), (0.98, 0.02, 1), (1.0, -0.05, 1), (0.95, -0.10, 0), (0.70, -0.16, 0), (0.35, -0.26, 0), (0.02, -0.34, 0)]
    n = 22
    verts, u, v = [], [], []
    for d, h, top in rows:
        for k in range(n):
            a = math.radians(-104 + 208 * k / (n - 1))
            far = r * d * (1 + sum(w * math.sin(a * (i * 2 + 3) + b) for i, (w, b) in enumerate(zip(wave, beat))))
            lift = r * (h + 0.05 * d * math.sin(a * 5 + beat[0]) + 0.10 * d * d)
            verts.append(at + out * (math.cos(a) * far - r * 0.10) + side * math.sin(a) * far + up * lift)
            u.append(d)
            v.append(top)
    faces = [(j * n + k, (j + 1) * n + k, (j + 1) * n + k + 1, j * n + k + 1) for j in range(len(rows) - 1) for k in range(n - 1)]
    one = mesh('bracket', verts, faces, [], smooth=True)
    b = bmesh.new()
    b.from_mesh(one.data)
    bmesh.ops.recalc_face_normals(b, faces=b.faces)
    b.to_mesh(one.data)
    b.free()
    return tagged(one, 'shelf', np.array(u), np.array(v))


def head():
    c = Clay((-0.13, -0.13, 0.13), (0.13, 0.10, 0.32), V, mirror=True)
    c.ball((0, -0.006, 0.227), (0.089, 0.073, 0.069))
    c.ball((0.040, -0.040, 0.206), (0.042, 0.038, 0.033), 0.03)
    c.ball((0, -0.068, 0.208), (0.036, 0.024, 0.024), 0.026)
    c.ball((0.036, -0.030, 0.262), (0.034, 0.030, 0.022), 0.04)
    # ボタンの糸に引かれて、へこんだ所・口の縫い目
    c.ball((0.037, -0.084, 0.238), (0.013, 0.012, 0.013), 0.016, dig=True)
    c.rod([(0, -0.0935, 0.1905), (0.016, -0.0905, 0.1915), (0.030, -0.0815, 0.1945)], [0.0016, 0.0016, 0.0010], 0.006, dig=True)
    face = slim(c, 'head', 5200)
    bpy.context.view_layer.update()
    parts = [face]
    for x, z, lean in ((0.037, 0.238, (0, 0, 0)), (-0.038, 0.2355, (0.10, 0, -0.16))):
        at, up = onto(face, x, z, 0.0012)
        parts += button(at, (up + Vector(lean)).normalized())
    # 右のボタンは、糸がゆるんで、余りが垂れている
    at, up = onto(face, -0.038, 0.2235, 0.0015)
    parts.append(thread([at + up * (0.001 + 0.004 * math.sin(k * 0.9)) + Vector((-0.0012 * k + 0.0016 * math.sin(k * 1.3), 0, -0.0034 * k)) for k in range(9)], 'pale', 0.0008))
    # 鼻の刺しゅう・鼻から口への糸・口と、それをまたぐ縫い目
    for k in range(9):
        z, half = 0.2215 - k * 0.00125, 0.0098 * (1 - k / 9.5) ** 0.75
        parts.append(thread([onto(face, half * t, z, 0.0012 - 0.0008 * abs(t))[0] for t in (-1, -0.5, 0, 0.5, 1)], 'nose', 0.00095))
    parts.append(thread([onto(face, 0, z, 0.0006)[0] for z in (0.2105, 0.206, 0.201, 0.196, 0.1915)]))
    smile = lambda x: 0.1905 + 4.6 * x * x
    parts.append(thread([onto(face, x, smile(x), 0.0010)[0] for x in np.linspace(-0.031, 0.031, 17)], thick=0.0012))
    for x in (-0.0255, -0.016, -0.0065, 0.0055, 0.0145, 0.0250):
        lean, tall = rng.uniform(-0.0014, 0.0014), rng.uniform(0.0046, 0.0060)
        parts.append(thread([onto(face, x + lean * t, smile(x) + tall * t, 0.0014)[0] for t in (-1, -0.4, 0.4, 1)], thick=0.0011))
    # きのこ：左の耳の付け根から、こめかみへ
    middle = Vector((0, -0.006, 0.227))
    for k, (turn, lift, r) in enumerate(((30, 66, 0.026), (52, 50, 0.030), (24, 47, 0.020), (62, 34, 0.025), (40, 34, 0.019), (62, 17, 0.017), (50, 17, 0.012), (12, 58, 0.013), (57, 3, 0.010), (28, 33, 0.009))):
        a, e = math.radians(turn), math.radians(lift)
        way = Vector((math.sin(a) * math.cos(e), -math.cos(a) * math.cos(e), math.sin(e)))
        hit, at, up, _ = face.ray_cast(middle + way * 0.3, -way)
        parts.append(bracket(at, up + Vector((0, -0.35, 0)), r, k))
    return parts


def body():
    c = Clay((-0.14, -0.21, -0.02), (0.14, 0.11, 0.19), V, mirror=True)
    c.ball((0, 0.006, 0.074), (0.077, 0.066, 0.076))
    c.ball((0, 0.006, 0.130), (0.053, 0.046, 0.048), 0.035)
    c.ball((0, 0.076, 0.034), 0.022, 0.006)
    c.rod([(0.040, -0.016, 0.036), (0.066, -0.085, 0.034), (0.077, -0.135, 0.036)], [0.038, 0.0355, 0.034], 0.012)
    c.ball((0.080, -0.150, 0.043), (0.035, 0.021, 0.043), 0.012, turned(z=10))
    made = [slim(c, 'body', 5600)]
    # 首のリボン：2 つの輪と、結び目
    b = Clay((-0.07, -0.10, 0.13), (0.07, -0.03, 0.19), V * 0.75, mirror=True)
    b.ball((0.031, -0.066, 0.158), (0.026, 0.010, 0.019), 0.004, turned(z=-24, y=6))
    b.press(lambda at: 0.0016 * np.cos(np.arctan2(at[..., 2] - 0.158, at[..., 0] - 0.002) * 11) * np.clip((at[..., 0] - 0.006) / 0.012, 0, 1), (0, -0.10, 0.13), (0.07, -0.03, 0.19))
    b.ball((0, -0.072, 0.158), (0.0095, 0.0085, 0.0115), 0.003)
    bow = slim(b, 'bow', 1300)
    return [*made, tagged(bow, 'bow')]


def arm():
    x, y, z = ARM
    c = Clay((0.02, -0.15, 0.06), (0.14, 0.03, 0.18), V)
    c.rod([(x, y, z), (0.090, -0.046, 0.112), (0.094, -0.098, 0.108)], [0.0205, 0.0215, 0.0215], 0.01)
    c.ball((0.093, -0.108, 0.110), (0.0225, 0.025, 0.024), 0.012)
    return [slim(c, 'arm', 1300)]


def ear():
    """付け根が原点、+z へまっすぐ。平たい面は ±x を向き、+x の側が内側。根もとで折れて垂れるので、曲がる所ほど細かい、そろった輪で作る"""
    rows = [(-0.010, 0.0085, 0.0150), (0.012, 0.0085, 0.0165), (0.045, 0.0085, 0.0225), (0.085, 0.0085, 0.0290), (0.120, 0.0082, 0.0300), (0.150, 0.0075, 0.0245), (0.172, 0.0055, 0.0140), (0.181, 0.0012, 0.0020)]
    zs = np.concatenate([np.linspace(-0.010, 0.080, 25), np.linspace(0.080, 0.165, 14)[1:], np.linspace(0.165, 0.181, 7)[1:]])
    a = np.linspace(0, math.tau, 26, endpoint=False)
    sides = np.sign(np.sin(a)) * np.abs(np.sin(a)) ** 0.85, np.sign(np.cos(a)) * np.abs(np.cos(a)) ** 0.85
    verts = []
    for z, (thick, half) in zip(zs, between(rows, zs)):
        x, y = sides[0] * thick, sides[1] * half
        # 内側は、毛のない布を縫い付けてあるので、少しくぼむ
        dish = ease(half - 0.003, half - 0.010, np.abs(y)) * ease(0.030, 0.045, z) * ease(0.172, 0.160, z)
        verts += [(px - 0.0024 * d * (px > 0), py, z) for px, py, d in zip(x, y, dish)]
    n = len(a)
    faces = [(j * n + k, j * n + (k + 1) % n, (j + 1) * n + (k + 1) % n, (j + 1) * n + k) for j in range(len(zs) - 1) for k in range(n)]
    one = mesh('ear', verts, [*faces, tuple(range((len(zs) - 1) * n, len(zs) * n))], [], smooth=True)
    b = bmesh.new()
    b.from_mesh(one.data)
    bmesh.ops.recalc_face_normals(b, faces=b.faces)
    b.to_mesh(one.data)
    b.free()
    return [tagged(one, 'fur')]


def book():
    """開いた本。背の下の端が原点、+z が上、表紙は -y、紙は +y を向く"""
    foot = 1 - round(TALL * 1024 / (WIDE * 2 + SPINE)) / 1024
    a = math.radians(OPEN)
    edge = lambda s, d: (s * (SPINE / 2 + d * math.cos(a)), d * math.sin(a))
    lean = lambda s, h: (-s * h * math.sin(a), h * math.cos(a))
    verts, faces, uvs = [], [], []

    def sheet(points_, spots, flip=False):
        o = len(verts)
        verts.extend(points_)
        order = tuple(range(o, o + len(points_)))
        faces.append(order[::-1] if flip else order)
        uvs.append([spots[i - o] for i in faces[-1]])
    # 表紙：-W〜W を、左から右へ。角は、少し外へ反っている
    steps = [(-1, d) for d in (WIDE, WIDE * 0.86, WIDE * 0.5, 0)] + [(1, d) for d in (0, WIDE * 0.5, WIDE * 0.86, WIDE)]
    curl = lambda d, z: 0.0050 * max(0, d / WIDE - 0.80) / 0.20 * max(0, 1 - z / (TALL * 0.35)) ** 1.5
    lines = [0, TALL * 0.08, TALL * 0.35, TALL]
    for (s0, d0), (s1, d1) in zip(steps, steps[1:]):
        for z0, z1 in zip(lines, lines[1:]):
            for back in (False, True):
                quad, spots = [], []
                for (s, d), z in (((s0, d0), z0), ((s1, d1), z0), ((s1, d1), z1), ((s0, d0), z1)):
                    x, y = edge(s, d)
                    nx, ny = lean(s, 0.0009 if back else 0.0)
                    quad.append((x + nx, y + ny - curl(d, z), z))
                    across = (s * (SPINE / 2 + d) + WIDE + SPINE / 2) / (WIDE * 2 + SPINE)
                    spots.append((0.02 + 0.18 * across, foot * (0.1 + 0.8 * z / TALL)) if back else (across, foot + (1 - foot) * z / TALL))
                sheet(quad, spots, back)
    # 紙：のどの所で、背へ向かって沈む。小口には、束ねた紙の縞
    wide = 0.6815 * foot
    left = [(6 + k * (wide * 1024 + 6)) / 1024 for k in range(4)]
    rows = [(t, THICK * (1 - (1 - min(1, t * 2.6)) ** 2.4 * 0.75)) for t in (0, 0.05, 0.12, 0.22, 0.36, 0.55, 0.78, 1.0)]
    low, high = 0.0025, TALL - 0.0025
    for s in (1, -1):
        spot = lambda t, h, z: (*np.add(edge(s, t * (WIDE - 0.003)), lean(s, h)), z)
        u = lambda t: left[0 if s > 0 else 1] + wide * (1 - t if s > 0 else t)
        for (t0, h0), (t1, h1) in zip(rows, rows[1:]):
            sheet([spot(t0, h0, low), spot(t1, h1, low), spot(t1, h1, high), spot(t0, h0, high)], [(u(t0), 0.004), (u(t1), 0.004), (u(t1), foot - 0.004), (u(t0), foot - 0.004)], s > 0)
            for z, turn in ((low, s < 0), (high, s > 0)):
                stripe = 0.90 + 0.09 * t0, 0.90 + 0.09 * t1
                sheet([spot(t0, 0.0009, z), spot(t1, 0.0009, z), spot(t1, h1, z), spot(t0, h0, z)], [(stripe[0], 0.01), (stripe[1], 0.01), (stripe[1], 0.12), (stripe[0], 0.12)], turn)
        sheet([spot(1, 0.0009, low), spot(1, 0.0009, high), spot(1, THICK, high), spot(1, THICK, low)], [(0.90, 0.02), (0.99, 0.02), (0.99, 0.14), (0.90, 0.14)], s > 0)
    one = mesh('book', verts, faces, [], smooth=False)
    layer = one.data.uv_layers.new(name='UVMap')
    layer.data.foreach_set('uv', np.array([uv for face in uvs for uv in face], np.float32).ravel())
    # めくれるページ：背から +x へ、まっすぐ寝かせた姿
    n = 14
    leaf = mesh('leaf', [(WIDE * k / n * 0.97, 0, z) for k in range(n + 1) for z in (low, high)], [(k * 2, k * 2 + 2, k * 2 + 3, k * 2 + 1) for k in range(n)], [], smooth=True)
    layer = leaf.data.uv_layers.new(name='UVMap')
    for loop in leaf.data.loops:
        x, _, z = leaf.data.vertices[loop.vertex_index].co
        layer.data[loop.index].uv = (left[2] + wide * x / WIDE, 0.004 + (foot - 0.008) * (z - low) / (high - low))
    art = [tile(OWN / f'last-book-{name}.png', name == 'colour') for name in ('colour', 'way', 'surface')]
    skin = dress('book', art[0], art[1] * 2 - 1, art[2][..., 1])
    for one_ in (one, leaf):
        one_.data.materials.append(skin)
    return {'book': one, 'leaf': leaf}


def together(pieces):
    """部品を 1 つにまとめ、絵を割り付けて塗り、また分ける。耳は、頭と重ならないよう、横へ離しておく"""
    apart = {'ear': 1.0}
    all_ = []
    for k, (name, parts) in enumerate(pieces.items()):
        for one in parts:
            one.data.transform(Matrix.Translation((apart.get(name, 0), 0, 0)))
            which = one.data.attributes.new('piece', 'INT', 'POINT')
            which.data.foreach_set('value', np.full(len(one.data.vertices), k, np.int32))
            all_.append(one)
    pick(*all_)
    bpy.ops.object.join()
    low = bpy.context.view_layer.objects.active
    unwrap(low, 0.004)
    held = np.empty(len(low.data.vertices), np.int32)
    low.data.attributes['piece'].data.foreach_get('value', held)
    # 顔に、いちばん広い所をあげる
    uv = low.data.uv_layers.active.data
    pick(low)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.average_islands_scale()
    bpy.ops.object.mode_set(mode='OBJECT')
    uv = low.data.uv_layers.active.data
    much = {'head': 1.35, 'body': 0.85}
    names = list(pieces)
    for loop in low.data.loops:
        uv[loop.index].uv = uv[loop.index].uv * much.get(names[held[loop.vertex_index]], 1.0)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.uv.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(margin=0.004, rotate=True)
    bpy.ops.object.mode_set(mode='OBJECT')
    m = maps(low, None, SIZE, far=0.05, tag='part')
    colour, rough, height, fur = paint(m, 1.0)
    skin = dress('plush', colour, rise(m, height), rough, coarse=2, spare=fur)
    low.data.materials.clear()
    low.data.materials.append(skin)
    # 点の色は、毛の長さ（糸・ボタン・きのこには、毛がない）
    part = np.empty(len(low.data.vertices) * 4, np.float32)
    low.data.color_attributes['part'].data.foreach_get('color', part)
    hairy = (part.reshape(-1, 4)[:, 0] < 0.5 / 16).astype(np.float32)
    colours(low, 'Color', np.stack([hairy] * 3, 1))
    low.data.color_attributes.remove(low.data.color_attributes['part'])
    made = {}
    for k, name in enumerate(names):
        one = low.copy()
        one.data = low.data.copy()
        one.name = name
        bpy.context.scene.collection.objects.link(one)
        b = bmesh.new()
        b.from_mesh(one.data)
        layer = b.verts.layers.int['piece']
        bmesh.ops.delete(b, geom=[v for v in b.verts if v[layer] != k], context='VERTS')
        b.to_mesh(one.data)
        b.free()
        one.data.attributes.remove(one.data.attributes['piece'])
        one.data.transform(Matrix.Translation((-apart.get(name, 0), 0, 0)))
        made[name] = one
    bpy.data.objects.remove(low)
    # 書き出す名前。サイトの側は、この名前で部品を探す
    for name, one in made.items():
        for other in [o for o in bpy.data.objects if o.name == name and o != one]:
            other.name = 'spare'
        one.name = name
    return made


def droop(at, over=2.8, r=0.020, stiff=0.010):
    """垂らした耳の形（確かめるための絵にだけ使う。サイトでは、同じ式をシェーダーで計算する）"""
    far = np.maximum(0, at[:, 2] - stiff)
    b, past = np.minimum(far / r, over), np.maximum(0, far - r * over)
    return np.stack([r * (1 - np.cos(b)) + past * math.sin(over) + at[:, 0] * np.cos(b), at[:, 1], np.minimum(at[:, 2], stiff) + r * np.sin(b) + past * math.cos(over) - at[:, 0] * np.sin(b)], 1)


def pose(made, out):
    """確かめるための絵：座って、本を開いた姿で撮る"""
    seen = [made['head'], made['body']]
    for side in (1, -1):
        for name in ('ear', 'arm'):
            one = made[name].copy()
            one.data = made[name].data.copy()
            bpy.context.scene.collection.objects.link(one)
            if name == 'ear':
                one.data.vertices.foreach_set('co', droop(points(one)).ravel())
                one.data.transform(Matrix.Translation(EAR) @ Matrix.Rotation(math.radians(-32), 4, 'Z'))
            if side < 0:
                one.data.transform(Matrix.Diagonal((-1, 1, 1, 1)))
                one.data.flip_normals()
            one.data.update()
            seen.append(one)
    for name in ('book', 'leaf'):
        one = made[name]
        one.matrix_world = Matrix.Translation(SPOT) @ Matrix.Rotation(math.radians(37), 4, 'X') @ (Matrix.Rotation(math.radians(70), 4, 'Z') if name == 'leaf' else Matrix.Identity(4))
        seen.append(one)
    for name in ('ear', 'arm'):
        made[name].hide_render = True
    bpy.context.view_layer.update()
    look(out, seen, ((0, 8), (24, 12), (-38, 10), (10, 40)), 900)


if __name__ == '__main__':
    start()
    done = together({'head': head(), 'body': body(), 'arm': arm(), 'ear': ear()})
    done.update(book())
    ship('last-reader', list(done.values()), views=(), colours=True)
    if os.environ.get('SHOTS'):
        pose(done, os.path.join(os.environ['SHOTS'], 'reader'))
