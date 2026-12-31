"""
星のカービィ ディスカバリーの世界の、草と葉。1 枚ずつ本物の面にして、日の光を透かす。町（kirby_town.py）が使う。
どれも、ひな形をいくつか作っておき、向きと大きさを変えて、1 つの形にまとめる（物の数を増やすと、撮る前の用意が重くなるため）
"""
import math

import bpy
import numpy as np

TAU = math.tau


def leafy(name, colour, through=0.42, gloss=0.05, rough=0.45):
    """光を透かす葉。頂点の色 tone を掛ける"""
    m = bpy.data.materials.new(name); m.use_nodes = True; m.use_backface_culling = False
    n, k = m.node_tree.nodes, m.node_tree.links; n.clear()
    tone, mix, front, back, shine, a, b, out = [n.new(f'ShaderNode{x}') for x in ('VertexColor', 'Mix', 'BsdfDiffuse', 'BsdfTranslucent', 'BsdfGlossy', 'MixShader', 'MixShader', 'OutputMaterial')]
    tone.layer_name, mix.data_type, mix.blend_type = 'tone', 'RGBA', 'MULTIPLY'
    mix.inputs['Factor'].default_value, mix.inputs['A'].default_value = 1, (*colour, 1)
    k.new(tone.outputs['Color'], mix.inputs['B'])
    for one in (front, back):
        k.new(mix.outputs['Result'], one.inputs['Color'])
    shine.inputs['Roughness'].default_value = rough
    a.inputs['Fac'].default_value, b.inputs['Fac'].default_value = through, gloss
    k.new(front.outputs[0], a.inputs[1]); k.new(back.outputs[0], a.inputs[2]); k.new(a.outputs[0], b.inputs[1]); k.new(shine.outputs[0], b.inputs[2]); k.new(b.outputs[0], out.inputs['Surface'])
    return m


class Patch:
    """同じ材料の葉を、まとめて 1 つの形にする"""

    def __init__(self, mat, seed=1):
        self.mat, self.rng, self.verts, self.faces, self.tones, self.count = mat, np.random.default_rng(seed), [], [], [], 0

    def add(self, verts, faces, tones):
        self.verts.append(verts); self.faces.append(faces + self.count); self.tones.append(tones); self.count += len(verts)

    def put(self, kinds, at, turn=None, size=1.0, tone=1.0, up=None):
        """ひな形の 1 つを選んで置く。up は、上にする向き（壁や、枝先に付けるとき）"""
        v, f, t = kinds[self.rng.integers(len(kinds))]
        a = self.rng.uniform(0, TAU) if turn is None else turn
        c, s = math.cos(a), math.sin(a)
        q = v @ np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]]) * size
        if up is not None:
            z = np.array(up, float); z /= np.linalg.norm(z); x = np.cross((0, 1, 0) if abs(z[1]) < 0.8 else (1, 0, 0), z); x /= np.linalg.norm(x)
            q = q @ np.array([x, np.cross(z, x), z])
        self.add(q + np.array(at, float), f, t * tone)

    def build(self, name):
        if not self.verts:
            return None
        v, f, t = np.concatenate(self.verts), np.concatenate(self.faces), np.concatenate(self.tones)
        made = bpy.data.meshes.new(name)
        made.vertices.add(len(v)); made.vertices.foreach_set('co', v.astype(np.float32).ravel())
        made.loops.add(f.size); made.loops.foreach_set('vertex_index', f.astype(np.int32).ravel())
        made.polygons.add(len(f)); made.polygons.foreach_set('loop_start', np.arange(0, f.size, 4, dtype=np.int32)); made.polygons.foreach_set('use_smooth', np.ones(len(f), bool))
        made.attributes.new('tone', 'FLOAT_COLOR', 'POINT').data.foreach_set('color', np.hstack([t, np.ones((len(t), 1))]).astype(np.float32).ravel())
        made.materials.append(self.mat); made.update(calc_edges=True)
        obj = bpy.data.objects.new(name, made); bpy.context.scene.collection.objects.link(obj)
        return obj


def ribbon(rows):
    """（左の点, 右の点）の列をつないだ、帯"""
    v = np.array([p for pair in rows for p in pair], float)
    return v, np.array([(i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2) for i in range(len(rows) - 1)])


def joined(parts):
    verts, faces, tones, at = [], [], [], 0
    for v, f, t in parts:
        verts.append(v); faces.append(f + at); tones.append(np.broadcast_to(t, (len(v), 3))); at += len(v)
    return np.concatenate(verts), np.concatenate(faces), np.concatenate(tones)


def blade(rng, tall, wide, lean, a, foot, tone, parts=5):
    """先の細い、しなった草の葉 1 枚。根もとは暗く、先は明るい"""
    out, side = np.array([math.cos(a), math.sin(a), 0]), np.array([-math.sin(a), math.cos(a), 0])
    rows = []
    for i in range(parts + 1):
        t = i / parts
        p = np.array([*foot, 0]) + out * lean * t ** 2.1 + np.array([0, 0, tall * (t - 0.16 * lean / max(tall, 0.01) * t ** 3)])
        w = wide * (0.72 + 0.6 * t) * max(0.02, 1 - t ** 2.4) / 2
        rows.append((p - side * w + out * w * 0.35, p + side * w + out * w * 0.35))
    v, f = ribbon(rows)
    lit = np.repeat(np.linspace(0.50, 1.16, parts + 1), 2)[:, None]
    return v, f, lit * np.array(tone)


GREENS = ((0.90, 1.0, 0.75), (1.0, 1.0, 1.0), (1.32, 1.10, 0.80), (0.72, 0.92, 1.0), (1.12, 1.06, 0.62))


def tufts(rng, tall, wide, count=26, spread=0.075, kinds=6, lean=0.5):
    """草のひとかたまりを、何通りか"""
    made = []
    for _ in range(kinds):
        parts = []
        for _ in range(count):
            r, a = spread * math.sqrt(rng.random()), rng.uniform(0, TAU)
            high = tall * rng.uniform(0.55, 1.08)
            parts.append(blade(rng, high, wide * rng.uniform(0.7, 1.25), high * lean * rng.uniform(0.15, 1.15), a + rng.uniform(-0.8, 0.8), (r * math.cos(a), r * math.sin(a)), GREENS[rng.integers(5)]))
        made.append(joined(parts))
    return made


def leaf(long_, wide, fold=0.30, sag=0.25, tone=(1, 1, 1), parts=5):
    """中すじで折れた、だ円の葉。根もとが原点で、x へ伸び、表が z"""
    rows, sides = [], []
    for i in range(parts + 1):
        t = i / parts; w = wide * math.sin(math.pi * min(1, 0.06 + t * 0.94)) ** 0.75 / 2; x, z = long_ * t, -sag * long_ * t * t
        rows.append((np.array([x, -w, z + w * fold]), np.array([x, 0, z]))); sides.append((np.array([x, 0, z]), np.array([x, w, z + w * fold])))
    return joined([(*ribbon(rows), np.array(tone)), (*ribbon(sides), np.array(tone) * 0.93)])


def turned(part, tilt, spin, at=(0, 0, 0)):
    """部品を、y のまわりに起こし（tilt）、z のまわりに回す（spin）"""
    v, f, t = part; c, s = math.cos(tilt), math.sin(tilt); v = v @ np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]]); c, s = math.cos(spin), math.sin(spin)
    return v @ np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]]) + np.array(at, float), f, t


def clusters(rng, size, count=9, kinds=6, narrow=0.62):
    """葉の集まり。真ん中から外へ開き、上（z）を向く"""
    made = []
    for _ in range(kinds):
        parts = []
        for i in range(count):
            one = leaf(size * rng.uniform(0.7, 1.2), size * narrow * rng.uniform(0.8, 1.15), tone=np.array(GREENS[rng.integers(5)]) * rng.uniform(0.78, 1.18))
            parts.append(turned(one, rng.uniform(0.05, 1.05), TAU * i / count + rng.uniform(-0.5, 0.5), (0, 0, rng.uniform(-0.2, 0.25) * size)))
        made.append(joined(parts))
    return made


def flower(rng, r, petals, wide, cup=0.25, tone=(1, 1, 1)):
    """花 1 つ（花びらだけ）。上（z）を向く"""
    return joined([turned(leaf(r, wide * rng.uniform(0.92, 1.08), 0.12, 0.10, np.array(tone) * rng.uniform(0.92, 1.04), 4), cup * rng.uniform(0.7, 1.3), TAU * i / petals + rng.uniform(-0.05, 0.05)) for i in range(petals)])


def bead(r, tone=(1, 1, 1), n=8):
    """花の芯：上が丸い、小さな粒"""
    rows = [(r * math.cos(b), r * 0.75 * math.sin(b)) for b in np.linspace(-0.3, math.pi / 2, 5)]
    v = np.array([(q * math.cos(TAU * k / n), q * math.sin(TAU * k / n), z) for q, z in rows for k in range(n)])
    f = np.array([(i * n + k, i * n + (k + 1) % n, (i + 1) * n + (k + 1) % n, (i + 1) * n + k) for i in range(4) for k in range(n)])
    return v, f, np.broadcast_to(np.array(tone, float), (len(v), 3)).copy()


def smooth(x, a, b):
    t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t)
