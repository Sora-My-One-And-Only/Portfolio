"""
島の空の雲（cloud0〜4）。時刻によって日の来る向きも色も変わるので、日の色は付けず、3 つの光を別々に撮っておく：
左の上から（left）・右の上から（right）・空ぜんたいから（dome）。ページの中で、いまの日の向きと色に合わせて混ぜる（src/lib/stage/forest/sky.ts）。

使い方: blender -b --factory-startup -P scripts/scenes/forest_sky.py -- <書き出す所> <cloud0 …> [small]
"""
import math
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from kit import arguments, film, lamp, sky, start  # noqa: E402

# 雲ごとの、幅の半分・高さ・大きな玉の数・乱数の種・いちばん高い所（-1〜1）
KINDS = [(2.5, 2.35, 7, 11, -0.25), (1.75, 1.35, 5, 8, 0.2), (3.5, 1.15, 14, 21, 0.35), (1.15, 0.86, 6, 14, -0.2), (2.2, 1.7, 6, 34, 0.45)]


def cloud(i):
    """わたのようにふくらんだ雲：下は平らで、上へ行くほど、小さな玉が、こぼれるように重なる"""
    half, high, many, seed, peak = KINDS[i]
    r = np.random.default_rng(seed)
    balls = []
    for k in range(many):
        u = k / (many - 1) * 2 - 1
        rise = max(0.34, 1 - (abs(u - peak * (1 - abs(u))) / 1.12) ** 1.7)
        size = high * 0.46 * rise * r.uniform(0.86, 1.14)
        balls.append((u * half * 0.80, r.uniform(-0.2, 0.2), size * 0.72, size))
        # 高い所は、玉を積み上げる
        if rise > 0.62:
            top = size * 0.62
            balls.append((u * half * 0.80 + r.uniform(-0.2, 0.2) * size, r.uniform(-0.15, 0.15), size * 1.25, top))
            if rise > 0.86:
                balls.append((u * half * 0.80 + r.uniform(-0.25, 0.25) * size, 0, size * 1.78, top * 0.72))
    for x, y, z, k in list(balls):
        for _ in range(17):
            a, b = r.uniform(0, math.tau), r.uniform(-0.1, 1.5)
            q = k * r.uniform(0.24, 0.46)
            at = (x + math.cos(a) * math.cos(b) * k * 0.94, y + math.sin(a) * math.cos(b) * k * 0.80, z + math.sin(b) * k * 0.96)
            balls.append((*at, q))
            # 玉の上に、もう 1 段、小さな玉
            for _ in range(4 if q > 0.16 else 0):
                c, d = r.uniform(0, math.tau), r.uniform(0.0, 1.5)
                balls.append((at[0] + math.cos(c) * math.cos(d) * q * 0.92, at[1] + math.sin(c) * math.cos(d) * q * 0.92, at[2] + math.sin(d) * q * 0.92, q * r.uniform(0.34, 0.56)))
    for n, (x, y, z, k) in enumerate(balls):
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=k, location=(x, y, z))
        bpy.context.object.name = f'puff{n}'
    for one in bpy.context.scene.collection.objects:
        one.select_set(True)
    bpy.ops.object.join()
    it = bpy.context.object
    bpy.ops.object.transform_apply(location=True)

    def apply(kind, name, **values):
        m = it.modifiers.new(name, kind)
        for key, value in values.items():
            setattr(m, key, value)
        bpy.ops.object.modifier_apply(modifier=name)

    apply('REMESH', 'one', mode='VOXEL', voxel_size=0.030)
    apply('SMOOTH', 'soft', factor=0.55, iterations=4)
    art = bpy.data.textures.new('lump', 'CLOUDS')
    art.noise_scale, art.noise_depth = 0.9, 0
    apply('DISPLACE', 'lump', texture=art, strength=0.16, mid_level=0.5)
    apply('SMOOTH', 'calm', factor=0.5, iterations=3)
    # 底を平らにする
    at = np.empty(len(it.data.vertices) * 3, np.float32)
    it.data.vertices.foreach_get('co', at)
    at = at.reshape(-1, 3)
    at[:, 2] = np.where(at[:, 2] < 0.14, 0.14 + (at[:, 2] - 0.14) * 0.24, at[:, 2])
    it.data.vertices.foreach_set('co', at.ravel())
    it.data.update()
    bpy.ops.object.shade_smooth()
    mat = bpy.data.materials.new('cloud')
    mat.use_nodes = True
    b = mat.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value, b.inputs['Roughness'].default_value = (0.90, 0.90, 0.90, 1), 1
    b.inputs['Specular IOR Level'].default_value = 0
    b.inputs['Subsurface Weight'].default_value, b.inputs['Subsurface Radius'].default_value, b.inputs['Subsurface Scale'].default_value = 0.85, (1, 1, 1), 0.16
    it.data.materials.clear()
    it.data.materials.append(mat)
    return half, high


if __name__ == '__main__':
    out, *names = arguments()
    small = 'small' in names
    for name in [n for n in names if n != 'small']:
        start()
        half, high = cloud(int(name[5:]))
        w = half * 2 + 0.9
        size = (384, 256) if small else (768, 512)
        for light in ('left', 'right', 'dome'):
            for one in [o for o in bpy.data.objects if o.type == 'LIGHT']:
                bpy.data.objects.remove(one)
            if light == 'dome':
                sky([(-1.0, (0.16, 0.16, 0.16)), (0.0, (0.46, 0.46, 0.46)), (1.0, (0.92, 0.92, 0.92))], 1.0)
            else:
                s = -1 if light == 'left' else 1
                sky([(-1.0, (0, 0, 0)), (1.0, (0, 0, 0))], 1.0)
                lamp('SUN', 3.1, (1, 1, 1), (s * 6.4, -4.6, 6.6), (0, 0, 0), math.radians(6))
            film(f'{out}/{name}-{light}.npz', size, (0, -60, w / 3 - 0.42), (0, 0, w / 3 - 0.42), 36 * 60 / w, 24 if small else 56, None, clear=True)
