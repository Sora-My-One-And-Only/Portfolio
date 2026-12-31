"""
遠くの景色：海のほうまで続く、草におおわれた四角い建物の列（far）と、もくもくした雲（cloud0〜4）。
雲は、日の当たりぐあいだけを撮っておき、色は、ページの中で時刻に合わせて付ける（src/lib/stage/kirby/air.ts）。

使い方: blender -b --factory-startup -P scripts/scenes/kirby_far.py -- <書き出す所> <far cloud0 …> [small]
"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from heap import Heap, R, T  # noqa: E402
from kirby_green import smooth  # noqa: E402
from kirby_town import Plants, skins  # noqa: E402
from kit import arguments, film, lamp, sky, start  # noqa: E402

LONG, TALL, AWAY = 128.0, 14.0, 420.0           # 遠景の幅と高さ（m）・カメラまでの距離（air.ts の FAR とそろえる）


def block(h, g, x, y, w, d, tall, key, seed, lean=0.0):
    """大きな、のっぺりした建物。窓は、同じ間隔のくぼみ。段ごとに草が生える"""
    r = np.random.default_rng(seed); step = r.choice([2.4, 2.8, 3.2])
    with h.at(T(x, y, 0), R('Y', lean)):
        h.box(key, (-w / 2, 0, -2), (w / 2, d, tall), 0.28)
        for z in np.arange(tall - 1.9, 0.4, -step):
            if r.random() < 0.72:
                n = max(1, int(w / 1.9))
                for i in range(n):
                    m = -w / 2 + w * (i + 0.5) / n
                    if r.random() < 0.86:
                        h.box('dust', (m - 0.55, -0.05, z), (m + 0.55, 0.2, z + 1.15), 0.12)
            else:
                h.box('dust', (-w / 2 + 0.7, -0.05, z), (w / 2 - 0.7, 0.2, z + 1.0), 0.16)
        h.box(key, (-w / 2 - 0.35, -0.45, tall - 0.2), (w / 2 + 0.35, d, tall + 0.45), 0.2)
    top = tall + 0.45 + math.sin(math.radians(-lean)) * 0
    for _ in range(int(w * 5)):
        g.grass.put(g.tuft, (x + r.uniform(-w / 2, w / 2) + tall * math.sin(math.radians(lean)), y + r.uniform(-0.3, 1.2), top - 0.05 - (0 if not lean else abs(lean) * 0.03)), size=r.uniform(2.6, 5.2), tone=r.uniform(0.85, 1.15))
    for _ in range(int(w * 0.8)):
        a = r.uniform(-w / 2, w / 2); long_ = r.uniform(0.8, 3.2)
        for k in np.arange(0, long_, 0.22):
            g.leaves.put(g.ivy, (x + a + tall * math.sin(math.radians(lean)), y - 0.5, top - 0.1 - k), size=r.uniform(3.0, 5.0) * (1.1 - 0.5 * k / long_), tone=r.uniform(0.8, 1.2), up=(r.uniform(-0.4, 0.4), -1, 0.4))
    if r.random() < 0.55:
        g.bush((x + r.uniform(-0.3, 0.3) * w, y + 1.2, top + 0.7), (r.uniform(1.0, 1.9), 1.0, r.uniform(0.8, 1.4)), 'leaves', 1.0, 0.12)


def far(h, g):
    r = np.random.default_rng(12); g.crown = [(v * 4.2, f, t) for v, f, t in g.crown]
    keys = ['white', 'stone', 'cream', 'sea', 'white', 'coral', 'stone', 'mint', 'white', 'sun']
    # 奥ほど、かすんで低く見える 3 列。文章のうしろに来る所は低く、ところどころで高くなる
    for row, (y, low, high, gap) in enumerate(((70, 3.4, 8.6, 2.0), (30, 2.4, 6.4, 3.6), (0, 1.0, 4.2, 6.5))):
        x = -LONG / 2 - 2
        while x < LONG / 2 + 2:
            w = r.uniform(3.4, 7.5); swell = 0.5 + 0.5 * math.sin(x * 0.115 + row * 1.7); tall = low + (high - low) * (0.25 * r.random() + 0.75 * swell ** 1.6)
            block(h, g, x + w / 2, y, w, 6, tall, keys[r.integers(len(keys))], int(r.integers(9999)), r.choice([0, 0, 0, 0, 3.5, -4.0]) if row < 2 else 0)
            x += w + r.exponential(gap)
    for _ in range(150):                        # 建物の足もとをうめる、木立
        x, y = r.uniform(-LONG / 2, LONG / 2), r.uniform(-8, 45); k = r.uniform(0.9, 2.2); g.bush((x, y, k * 0.42), (k * 1.25, k, k * 0.8), 'leaves' if r.random() < 0.6 else 'deep', r.uniform(0.85, 1.1), 0.10)


def cloud(seed):
    """もくもくした雲：大きな玉のまわりに、小さな玉を、上へ寄せて重ねる。底は、平ら"""
    r = np.random.default_rng([4, 9, 15, 23, 31][seed]); wide = [3.4, 2.5, 4.4, 1.8, 3.0][seed]; balls = []
    for i in range([7, 5, 9, 4, 6][seed]):
        x = wide * (i / ([7, 5, 9, 4, 6][seed] - 1) * 2 - 1) * 0.80; k = 1.05 * (1 - (abs(x) / wide) ** 1.7 * 0.66) * r.uniform(0.8, 1.15); balls.append((x, r.uniform(-0.25, 0.25), k * 0.72, k))
    for x, y, z, k in list(balls):
        for _ in range(16):
            a, b = r.uniform(0, math.tau), r.uniform(-0.15, 1.45); q = k * r.uniform(0.28, 0.56); balls.append((x + math.cos(a) * math.cos(b) * k * 0.86, y + math.sin(a) * math.cos(b) * k * 0.7, z + math.sin(b) * k * 0.88, q))
    for i, (x, y, z, k) in enumerate(balls):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4, radius=k, location=(x, y, z)); bpy.context.object.name = f'puff{i}'
    for one in bpy.context.scene.collection.objects:
        one.select_set(True)
    bpy.ops.object.join(); it = bpy.context.object; bpy.ops.object.transform_apply(location=True)
    m = it.modifiers.new('one', 'REMESH'); m.mode, m.voxel_size = 'VOXEL', 0.045; bpy.ops.object.modifier_apply(modifier='one')
    m = it.modifiers.new('soft', 'SMOOTH'); m.factor, m.iterations = 0.6, 7; bpy.ops.object.modifier_apply(modifier='soft')
    for size, strong in ((0.75, 0.20), (0.26, 0.075)):
        art = bpy.data.textures.new('lump', 'CLOUDS'); art.noise_scale, art.noise_depth = size, 2; m = it.modifiers.new('lump', 'DISPLACE'); m.texture, m.strength, m.mid_level = art, strong, 0.5; bpy.ops.object.modifier_apply(modifier='lump')
    bpy.ops.object.shade_smooth(); mat = bpy.data.materials.new('cloud'); mat.use_nodes = True; b = mat.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value, b.inputs['Roughness'].default_value = (0.86, 0.86, 0.86, 1), 1
    b.inputs['Subsurface Weight'].default_value, b.inputs['Subsurface Radius'].default_value, b.inputs['Subsurface Scale'].default_value = 0.75, (1, 1, 1), 0.35; it.data.materials.clear(); it.data.materials.append(mat)
    cut = it.data.vertices; flat = np.empty(len(cut) * 3, np.float32); cut.foreach_get('co', flat); flat = flat.reshape(-1, 3); flat[:, 2] = np.where(flat[:, 2] < 0.16, 0.16 + (flat[:, 2] - 0.16) * 0.30, flat[:, 2]); cut.foreach_set('co', flat.ravel()); it.data.update()
    return wide


if __name__ == '__main__':
    out, *names = arguments(); small = 'small' in names
    for name in [n for n in names if n != 'small']:
        start(); bpy.context.scene.unit_settings.system = 'METRIC'
        if name == 'far':
            h, g = skins(Heap(9)), Plants(77); far(h, g); h.whole('far'); g.build(); sky([(-1.0, (0.24, 0.36, 0.14)), (0.0, (0.85, 0.93, 0.95)), (0.3, (0.45, 0.72, 0.95)), (1.0, (0.12, 0.42, 0.92))], 1.0); lamp('SUN', 4.2, (1.0, 0.93, 0.80), (-5.2, -6.2, 8.0), (0, 0, 0), math.radians(1.4))
            size = (2048, 224) if small else (4096, 448); film(f'{out}/{name}.npz', size, (0, -AWAY, TALL / 2 - 0.4), (0, 0, TALL / 2 - 0.4), 36 * AWAY / LONG, 24 if small else 80, None, clear=True, mist=600)
        else:
            wide = cloud(int(name[5:])); sky([(-1.0, (0.10, 0.10, 0.10)), (0.0, (0.26, 0.26, 0.26)), (1.0, (0.42, 0.42, 0.42))], 1.0); lamp('SUN', 3.0, (1, 1, 1), (-5.2, -4.2, 8.6), (0, 0, 0), math.radians(4))
            w = wide * 2 + 1.7; size = (360, 180) if small else (760, 380); film(f'{out}/{name}.npz', size, (0, -60, w / 4 - 0.35), (0, 0, w / 4 - 0.35), 36 * 60 / w, 24 if small else 64, None, clear=True)
