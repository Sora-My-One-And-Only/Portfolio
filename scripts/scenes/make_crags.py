"""
ゼルダの世界の岩：真ん中で 2 つに裂けた岩山（peaks。100 m を 1 として作る）と、草原に転がる、割れた石（stones）。
山は、まず大きな形（ふもとの広がり・縦の張り出しと谷・段になった棚）を決め、絵筆の跡のある岩の絵の、凹凸の高さで押し出す。サイトの側で、同じ絵の色を、同じ場所に重ねるので、描かれたひび・段と、形のひび・段が合う。
（同じ高さの層を積むと樽に、柱を束ねると水晶に、岩の板を重ねると積んだ箱に見えた）
高さの絵は、先に「python scripts/make-zelda-surfaces.py <標志の second フォルダ> <SCENE_ASSETS>/own」で作っておく。
向き：手前（-y）が南。サイトでは、いつも南から見るので、北の面は作らない。
"""
import math

import bmesh
import bpy
import numpy as np
from mathutils.kdtree import KDTree

from craft import OWN
from heap import Heap, T
from kit import arguments, start



def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def heights(name):
    """くり返しの高さの絵（0〜1。下の端が 0 行目）と、そこから 1 点を読む関数"""
    image = bpy.data.images.load(str(OWN / f'zelda-{name}-high.png'))
    image.colorspace_settings.name = 'Non-Color'
    wide, tall = image.size
    spots = np.array(image.pixels[:], np.float32).reshape(tall, wide, -1)[..., 0]

    def read(u, v):
        x, y = np.mod(u, 1) * wide - 0.5, np.mod(v, 1) * tall - 0.5
        i, j = np.floor(x).astype(int), np.floor(y).astype(int)
        fx, fy = x - i, y - j
        at = lambda a, b: spots[b % tall, a % wide]
        return (at(i, j) * (1 - fx) + at(i + 1, j) * fx) * (1 - fy) + (at(i, j + 1) * (1 - fx) + at(i + 1, j + 1) * fx) * fy
    return read


# 絵 1 枚の幅（100 m を 1 とする）
TILE = 2.3


def crag(h, cliff, x, y, tall, wide, deep, seed, arc=(-130, 130), sheer=None, flare=0.55, shelves=(), lean=0.0, grid=(210, 180), keep=3000, push=0.15, crown=0.12, slant=(0, 0.0)):
    """岩山 1 つ。sheer は（向き, 距離）で、裂け目の側の、切り立った面。shelves は（高さ, 向き, 広がり, 奥行き）で、棚。push は、絵の凹凸で押し出す深さ。slant は（向き, 割合）で、その反対の側へ、頂が下がっていく（2 つの山が、もとは 1 つだったように見える）"""
    rng = np.random.default_rng(seed)
    turn = np.radians(np.linspace(*arc, grid[0]))
    waves = [(k, rng.uniform(0, math.tau), 1 / k ** 0.6) for k in (3, 5, 8)]
    skyline = [(k, rng.uniform(0, math.tau), 1 / k ** 0.5) for k in (2, 5, 9)]
    rim = tall * (1 - crown * (0.5 + 0.5 * sum(w * np.sin(k * turn + p) for k, p, w in skyline) / sum(w for *_, w in skyline)) - slant[1] * (1 - np.cos(turn - math.radians(slant[0]))) / 2)
    girth, slide = (wide + deep) / 2 + flare * 0.35, rng.uniform(0, 1, 2)
    seat = lambda a, z: (a * girth / TILE + slide[0], z / TILE + slide[1])

    def form(a, z):
        r = (np.abs(np.sin(a) / wide) ** 2.7 + np.abs(np.cos(a) / deep) ** 2.7) ** (-1 / 2.7)
        # 縦の張り出しと、切れこんだ谷
        ribs = sum(w * (np.abs(np.sin((k * a + p) / 2 + 0.16 * np.sin(z * 1.3 + p))) ** 0.6 - 0.72) for k, p, w in waves)
        r = r * (1 + 0.24 * ribs)
        for high, way, spread, back in shelves:
            inside = np.exp(-((((a - math.radians(way) + math.pi) % math.tau - math.pi) / math.radians(spread)) ** 4))
            r = r - back * inside * smooth(high - 0.04, high + 0.05, z + 0.10 * np.sin(a * 4 + way))
        r = r + flare * (1 - z / tall) ** 2.3
        if sheer:
            facing = np.cos(a - math.radians(sheer[0]))
            r = np.minimum(r, np.where(facing > 0.12, (sheer[1] + 0.16 * (1 - z / tall) ** 2 + 0.05 * np.sin(z * 2.1 + seed)) / np.maximum(facing, 0.12), 99))
        return r

    A, V = np.meshgrid(turn, np.linspace(0, 1, grid[1]))
    Z = V * rim[None] - 0.12 * (1 - V)
    R = form(A, np.clip(Z, 0, tall)) + push * (cliff(*seat(A, Z)) - 0.62) + push * 0.45 * (cliff(*seat(A * 2.7 + 0.4, Z * 2.7 + 0.2)) - 0.62)
    # 頂：端が丸く欠けて、ゆるく盛り上がる
    R = R * (1 - 0.08 * smooth(0.96, 1.0, V) ** 2)
    place = lambda r, a, z: np.stack([x + lean * np.clip(z, 0, None) / tall + r * np.sin(a), y - r * np.cos(a), z], -1)
    spots = [place(R, A, Z)]
    for back, dome in ((0.93, 0.03), (0.76, 0.06), (0.50, 0.08), (0.24, 0.09), (0.0, 0.09)):
        # 真ん中へ行くほど、頂の高さをそろえる（そろえないと、真ん中に、縦の裂け目が見える）
        level = rim[None] * back + rim.mean() * (1 - back)
        spots.append(place(R[-1:] * back, A[-1:], level + dome + rng.normal(0, 0.008, (1, len(turn))) * (back > 0)))
    spots = np.concatenate(spots)
    # 谷は暗く、張り出した角は明るい
    soft = lambda a, n: sum(np.roll(a, k, axis) for axis in (0, 1) for k in (-n, n)) / 4
    bend = np.clip(1 + (R - soft(R, 4)) * 5.0, 0.72, 1.30)
    bend[:4], bend[-4:], bend[:, :4], bend[:, -4:] = 1, 1, 1, 1
    tone = np.concatenate([bend, np.ones((5, len(turn)))])
    verts, faces, tone = fewer(spots, tone.ravel(), keep)
    # 絵の場所は、小さな整数に丸めてしまえるように、0〜1 に収める（サイトの側で 8 を掛ける）
    a, z = np.arctan2(verts[:, 0] - x - lean * np.clip(verts[:, 2], 0, None) / tall, y - verts[:, 1]), verts[:, 2]
    h.add('rock', verts, faces, None, False, np.repeat(tone[:, None], 3, 1), uv=(np.stack(seat(a, z), -1) + 2) / 8)
    print('NOTE crag', len(faces), 'faces')


def fewer(spots, tone, keep):
    """平らな所の、要らない点を減らす。明るさは、近くの点から写す"""
    rows, cols = spots.shape[:2]
    spots = spots.reshape(-1, 3)
    mesh = bpy.data.meshes.new('crag')
    mesh.from_pydata(spots.tolist(), [], [(j * cols + i, j * cols + i + 1, (j + 1) * cols + i + 1, (j + 1) * cols + i) for j in range(rows - 1) for i in range(cols - 1)])
    obj = bpy.data.objects.new('crag', mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.modifiers.new('fewer', 'DECIMATE').ratio = keep / (2 * (rows - 1) * (cols - 1))
    made = obj.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    tree = KDTree(len(spots))
    for i, p in enumerate(spots):
        tree.insert(p, i)
    tree.balance()
    verts = np.array([v.co for v in made.vertices])
    out = verts, [tuple(f.vertices) for f in made.polygons], np.array([np.mean([tone[i] for _, i, _ in tree.find_n(v, 4)]) for v in verts])
    bpy.data.objects.remove(obj)
    return out


def peaks():
    h, cliff = Heap(5), heights('cliff')
    h.skin('rock', art='zelda_cliff', rough=1.0, vary=0.0)
    # 左の山：低く、肩が左へ下りていく
    crag(h, cliff, -1.12, 0.05, 4.45, 0.84, 1.00, 3, sheer=(90, 0.78), slant=(90, 0.20), lean=-0.06, shelves=((3.35, -50, 42, 0.20), (2.25, -5, 46, 0.22), (1.25, -60, 50, 0.24)))
    crag(h, cliff, -1.98, -0.10, 2.75, 0.62, 0.78, 8, arc=(-135, 75), flare=0.60, slant=(90, 0.24), shelves=((1.80, -40, 50, 0.18), (0.95, 0, 46, 0.20)), grid=(150, 120), keep=1500)
    crag(h, cliff, -1.30, -0.92, 1.50, 0.52, 0.46, 12, arc=(-115, 115), flare=0.42, shelves=((0.85, 20, 50, 0.14),), grid=(130, 80), keep=900)
    # 右の山：高く、いただきが右へ傾く
    crag(h, cliff, 1.16, 0.10, 4.95, 0.92, 1.08, 19, sheer=(-90, 0.80), slant=(-90, 0.17), lean=0.10, shelves=((3.90, 40, 44, 0.22), (2.70, 0, 40, 0.20), (1.55, 55, 50, 0.24)), keep=3400)
    crag(h, cliff, 2.12, 0.00, 3.30, 0.62, 0.84, 22, arc=(-75, 135), flare=0.62, slant=(-90, 0.24), shelves=((2.20, 50, 50, 0.20), (1.15, 10, 46, 0.20)), grid=(150, 130), keep=1700)
    crag(h, cliff, 1.58, -0.98, 1.85, 0.60, 0.50, 29, arc=(-115, 115), flare=0.46, shelves=((1.10, -20, 50, 0.16),), grid=(140, 90), keep=1000)
    h.send('zelda-peaks', far=0.8, depth=0.9, floor=-0.1, angle=40, views=((0, 6), (-28, 10)), samples=64, size=1100)


def chunk(h, key, rng, seat, size, cuts=15, near=(0.66, 0.90), soft=0.085, flat=None, turn=0.0, fine=False):
    """粗く割れた石のかたまり 1 つ：まばらに散らした向きの平らな面で割り、角をすり減らす。flat を渡すと、上をその高さ（m）で平らに割る。fine は、近くで見る石"""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=6.0)
    spin = rng.uniform(0, math.tau)
    for i in range(cuts):
        # 向きは、球の上にむらなく置いてから、少しずつ散らす（片側だけに面が集まらないように）
        z = 1 - 2 * (i + 0.5) / cuts
        a = spin + i * 2.39996
        way = np.array([math.cos(a) * math.sqrt(1 - z * z), math.sin(a) * math.sqrt(1 - z * z), z]) + rng.normal(0, 0.20, 3)
        way /= np.linalg.norm(way)
        slit(bm, way * rng.uniform(*near), way)
    if flat is not None:
        slit(bm, (0, 0, flat / size[2]), (0.02, -0.03, 1))
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.05)
    bmesh.ops.dissolve_limit(bm, angle_limit=0.02, verts=bm.verts, edges=bm.edges)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    worn = set(bmesh.ops.bevel(bm, geom=bm.edges[:], offset=soft, segments=2 if fine else 1, affect='EDGES', profile=0.6, clamp_overlap=True)['faces'])
    wide = [f for f in bm.faces if f not in worn and f.calc_area() > 0.07]
    bmesh.ops.inset_individual(bm, faces=wide, thickness=0.07, use_even_offset=True)
    bm.verts.index_update()
    near_edge = {v.index for f in bm.faces if f in worn for v in f.verts}
    c, s = math.cos(turn), math.sin(turn)
    spots = np.array([tuple(v.co) for v in bm.verts]) * size
    spots = np.stack([spots[:, 0] * c - spots[:, 1] * s, spots[:, 0] * s + spots[:, 1] * c, spots[:, 2]], -1) + seat
    shade = rng.uniform(0.94, 1.06)
    h.add(key, spots, [tuple(v.index for v in f.verts) for f in bm.faces], None, False, np.array([(shade, 0, 1.0 if i in near_edge else 0.0) for i in range(len(spots))]))
    bm.free()


def slit(bm, seat, way):
    """平らな面で割って、外側を捨て、切り口をふさぐ"""
    bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=seat, plane_no=way, clear_outer=True)
    bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary])


# 石の種類（いくつかのかたまりの、場所・大きさ・向き）。サイトの側で、1 つずつ取り出して、たくさん並べる
STONES = dict(
    lone=(4, [((0, 0, 0), (1.0, 0.86, 0.74), {})]),
    pair=(9, [((0, 0, 0), (0.98, 0.84, 0.78), {}), ((-0.74, 0.26, -0.20), (0.60, 0.56, 0.52), dict(turn=0.8))]),
    heap=(17, [((0.10, 0.10, 0.02), (0.86, 0.78, 0.66), {}), ((-0.78, -0.14, -0.16), (0.56, 0.62, 0.42), dict(turn=0.5)), ((0.72, -0.40, -0.22), (0.52, 0.46, 0.36), dict(turn=2.0))]),
    # 池の石：うさぎの立つ所は、高さ 0.44 m で平ら
    perch=(23, [((0, 0, -0.28), (1.62, 1.42, 0.90), dict(flat=0.72, near=(0.72, 0.94), cuts=17, soft=0.05, fine=True)), ((-1.15, -0.55, -0.34), (0.80, 0.66, 0.50), dict(turn=0.6, soft=0.07)), ((1.20, 0.62, -0.30), (0.72, 0.80, 0.46), dict(turn=1.4, soft=0.07))]),
    # 丘の大岩：丸く、上だけが平ら
    boulder=(31, [((0, 0, 0), (1.06, 1.02, 0.98), dict(flat=0.775, cuts=22, near=(0.80, 0.95), soft=0.06, fine=True))]),
)
APART = 4.0


def stones():
    h = Heap(3)
    for k, (name, (seed, parts)) in enumerate(STONES.items()):
        # まとめるときに、同じ質感として 1 つにされないよう、荒さを変えておく
        h.skin(name, rough=1.0 - k * 0.1, vary=0.0)
        rng = np.random.default_rng(seed)
        for seat, size, more in parts:
            chunk(h, name, rng, np.array(seat) + (k * APART, 0, 0), np.array(size), **more)
    h.send('zelda-stones', far=0.8, depth=0.85, floor=-0.55, angle=32, views=((0, 16), (24, 24)), samples=96, size=1100)


start()
MADE = dict(peaks=peaks, stones=stones)
for name in arguments() or MADE:
    MADE[name]()
