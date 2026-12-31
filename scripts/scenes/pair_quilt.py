"""
It Takes Two の世界の、キルトの 1 枚のふくらみと、連絡先の織りネーム。
ふくらみは、縫い目で留めた布を、綿で下から押し上げて作る（布の計算をするので、針目ごとに、ほんとうの引きつれが寄る）。
長さは m（ページの 1px が 1mm）。真ん中が原点で、表は -y（こちら）を向く。
"""
import math

import bpy
import numpy as np

from cloth import drape, points
from craft import pick
from paintwork import QUICK, noise
from pair_binding import field, round_
from pair_buttons import yarn
from pair_frame import ease
from stuffed import cloth, lin, material

PATCH, LABEL = (0.100, 0.148), (0.200, 0.040)
# 縫い目の、縁からの距離・針目の長さ・すき間
INSET, LONG, GAP = 0.0092, 0.0074, 0.0056


def puffed():
    """綿の入った布 1 枚。まわりは隣の布と縫い合わされ、少し内側を、手縫いの糸が押さえる"""
    step = 0.0030 if QUICK else 0.0023
    n, m = round(PATCH[0] * 2 / step) + 1, round(PATCH[1] * 2 / step) + 1
    x, y = np.meshgrid(np.linspace(-PATCH[0], PATCH[0], n), np.linspace(-PATCH[1], PATCH[1], m))
    k = np.arange(n * m).reshape(m, n)
    quads = np.stack([k[:-1, :-1], k[:-1, 1:], k[1:, 1:], k[1:, :-1]], -1).reshape(-1, 4)
    data = bpy.data.meshes.new('puff')
    # まっ平らだと、どちらへもしわが寄らないので、ごく小さなむらを付けておく
    at = np.stack([x, y, 0 * x], -1).reshape(-1, 3)
    at[:, 2] = 0.0006 * noise(at, 46.0, 2, 3.0)
    data.from_pydata(at.tolist(), [], quads.tolist())
    one = bpy.data.objects.new('puff', data)
    bpy.context.scene.collection.objects.link(one)

    def pinned(p):
        near = np.minimum(PATCH[0] - np.abs(p[:, 0]), PATCH[1] - np.abs(p[:, 1]))
        tall = PATCH[0] - np.abs(p[:, 0]) < PATCH[1] - np.abs(p[:, 1])
        along = np.where(tall, p[:, 1], p[:, 0])
        line = np.abs(near - INSET) < step * 0.75
        return ((near < step * 0.5) | (line & ((along / (LONG + GAP)) % 1 < LONG / (LONG + GAP)))).astype(float)

    done = drape(one, [], 42, 0.040, 0.60, 22, 0.30, -1.0, pinned, 0.0012, False, None, 7, 1)
    # 計算は粗い網で済ませ、なめらかに割り直す
    soft = done.modifiers.new('soft', 'SUBSURF')
    soft.levels = soft.render_levels = 2
    pick(done)
    bpy.ops.object.modifier_apply(modifier=soft.name)
    done.data.polygons.foreach_set('use_smooth', np.ones(len(done.data.polygons), bool))
    p = points(done)
    print('PUFF', p[:, 2].min().round(4), p[:, 2].max().round(4))
    done.data.vertices.foreach_set('co', np.stack([p[:, 0], -p[:, 2], p[:, 1]], -1).astype(np.float32).ravel())
    done.data.flip_normals()
    done.data.update()
    done.data.materials.clear()
    m_ = material('grey', 0.95, shine=0.0)
    m_.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (0.5, 0.5, 0.5, 1)
    for link in list(m_.node_tree.links):
        if link.to_socket.name == 'Base Color':
            m_.node_tree.links.remove(link)
    done.data.materials.append(m_)


def label():
    """織りネーム。両端を折り返し、4 針ずつ縫い留めてある。横のうねだけを織り目にし、横に伸ばしても変わらないようにする"""
    half, tall = LABEL
    band = 0.017

    def high(x, z, d):
        far = half - np.abs(x)
        lie = 0.0050 * ease(0.0, 0.060, far) * (1 - 0.35 * (z / tall) ** 2)
        fold = 0.0026 * ease(band + 0.0016, band - 0.0004, far)
        return round_(d, 0.0022, 0.0030) + lie + fold + 0.00014 * np.cos(z / 0.0021 * math.tau) - 0.0016 * np.exp(-((far - 0.0085) / 0.0030) ** 2) * (0.5 - 0.5 * np.cos(z / 0.0180 * math.tau))

    def tint(x, z, d, y):
        far = half - np.abs(x)
        red = ease(band + 0.0006, band - 0.0006, far)[..., None]
        rib = (0.972 + 0.028 * np.cos(z / 0.0021 * math.tau))[..., None]
        # 上下の耳に、細い色の線を 1 本ずつ織りこむ
        edge = (ease(0.0052, 0.0060, d) * ease(0.0086, 0.0078, d) * (far > band))[..., None]
        plain = lin('#fff6e4') * (1 - edge) + lin('#d9a45f') * edge
        return (plain * (1 - red) + lin('#b52a20') * red) * rib

    field('label', half, tall, 0.004, high, tint, material('satin', 0.62, sheen=0.25, shine=0.3), 0.0014 if QUICK else 0.0005, -0.001)
    for s in (-1, 1):
        for k in range(4):
            z = (k - 1.5) * 0.0180
            x = s * (half - 0.0085)
            yarn([(x + s * t * 0.0062, -(0.0052 + 0.0016 * (1 - t * t) - 0.0052 * max(0.0, abs(t) - 0.75) * 4), z + 0.0010 * t * (-1) ** k) for t in (-1, -0.7, 0, 0.7, 1)], 0.00115, '#ffe9c4', 2, 5.4, 30)
