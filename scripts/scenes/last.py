"""
The Last of Us の世界へ入るときに、画面を埋める、つたの葉。葉は 1 枚ずつ、自分で作った形（shapes.py の IVY）。

使い方: blender -b --factory-startup -P scripts/scenes/last.py -- cloak 出力.npz [幅] [細かさ] [名前=値 …]
  layer=0〜2 で、奥・中・手前の 3 枚。order=1 を付けると、葉ごとの組と、増える順番の番号を撮る。仕上げは finish.py（値は looks.json）
"""
import sys
from pathlib import Path

import bpy
import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from kit import arguments, dome, film, lamp, light_material, material, start  # noqa: E402
from shapes import IVY, leaves  # noqa: E402

shot, out, *rest = arguments()
WIDTH = int(rest[0]) if rest else 900
SAMPLES = int(rest[1]) if len(rest) > 1 else 40
TRY = dict(one.split('=') for one in rest[2:] if '=' in one)
SIZE = (WIDTH, round(WIDTH * 9 / 16))
start()

GREEN = ((0.055, 0.115, 0.022), (0.090, 0.165, 0.030), (0.034, 0.078, 0.020), (0.135, 0.185, 0.040))


def veined(m):
    """葉の付け根から、5 つの先へ伸びる、明るい葉脈"""
    nodes, links = m.node_tree.nodes, m.node_tree.links
    def do(kind, a, b=None, clamp=False):
        one = nodes.new('ShaderNodeMath')
        one.operation, one.use_clamp = kind, clamp
        for slot, v in zip(one.inputs, (a, b)):
            if isinstance(v, (int, float)):
                slot.default_value = v
            elif v is not None:
                links.new(v, slot)
        return one.outputs[0]
    spot, split = nodes.new('ShaderNodeUVMap'), nodes.new('ShaderNodeSeparateXYZ')
    spot.uv_map = 'leaf'
    links.new(spot.outputs[0], split.inputs[0])
    x, y = do('ABSOLUTE', split.outputs[0]), split.outputs[1]
    near = 1.0
    for tx, ty in ((0.0, 1.0), (0.721, 0.693), (0.999, 0.045)):
        off = do('ABSOLUTE', do('SUBTRACT', do('MULTIPLY', x, ty), do('MULTIPLY', y, tx)))
        near = do('MINIMUM', near, do('ADD', off, do('LESS_THAN', do('ADD', do('MULTIPLY', x, tx), do('MULTIPLY', y, ty)), 0.0)))
    line = do('SUBTRACT', 1.0, do('DIVIDE', near, 0.022), True)
    b = nodes['Principled BSDF']
    mix = nodes.new('ShaderNodeMix')
    mix.data_type = 'RGBA'
    links.new(do('MULTIPLY', line, 0.55), mix.inputs['Factor'])
    colour = b.inputs['Base Color']
    if colour.links:
        links.new(colour.links[0].from_socket, mix.inputs['A'])
    else:
        mix.inputs['A'].default_value = colour.default_value
    mix.inputs['B'].default_value = (0.30, 0.36, 0.13, 1)
    links.new(mix.outputs['Result'], colour)


if shot == 'cloak':
    # 入る場面では、葉が 1 枚ずつ増えて画面を埋め、組ごとに風で散る。奥・中・手前の 3 枚（layer）に分け、葉を欠けさせない。
    # order=1 は、同じ配置のまま、葉ごとの組（3 つ）と増える順番を、赤の濃さにして撮る。仕上げで、透明度の代わりに入れる（looks.json の mark）
    layer, ways = int(TRY.get('layer', 0)), TRY.get('order')
    n, small, big, shine = ((3600, 0.10, 0.17, 0.42), (1300, 0.15, 0.24, 0.75), (420, 0.22, 0.36, 1.0))[layer]
    rng = np.random.default_rng(14 + layer)
    x, y, deep = rng.uniform(-1.80, 1.80, n), rng.uniform(-1.05, 1.22, n), rng.uniform(0, 0.25, n)
    order = np.clip(1 - np.maximum(np.abs(x) / 1.78, np.abs(y - 0.08) / 1.05) * 0.85 + rng.normal(0, 0.09, n), 0, 1)
    mark = (50 + rng.integers(0, 3, n) * 68 + np.round(order * 66)) / 255
    facing, drop = rng.normal(0, 0.30, (n, 3)) + (0, -1, 0.42), rng.normal(0, 0.42, (n, 3)) + (0, 0, -1)
    tones = [light_material('mark', (0, 0, 0), 1)] if ways else [material(f'near{i}', tuple(c * shine for c in tone), 0.42, through=0.30, bump=((60, 60, 60), 0.10)) for i, tone in enumerate(GREEN)]
    kinds = np.zeros(n, int) if ways else rng.choice(4, n, p=(0.32, 0.30, 0.26, 0.12))
    # 大きく写るので、輪郭の角を丸め、葉脈を付ける
    rim = IVY
    for _ in range(2):
        rim = [(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) for a, b in zip(rim, rim[1:] + rim[:1]) for t in (0.25, 0.75)]
    made = leaves('cloak', np.stack([x, -deep, y], -1), facing, drop, rng.uniform(small, big, n), tones, kinds, rim, 0.16)
    if ways:
        m = made.data.color_attributes.new('mark', 'FLOAT_COLOR', 'CORNER')
        paint = np.stack([mark, mark, mark, np.ones(n)], -1).repeat(len(m.data) // n, 0)
        m.data.foreach_set('color', paint.astype(np.float32).ravel())
        nodes, links = tones[0].node_tree.nodes, tones[0].node_tree.links
        source, glow, end = nodes.new('ShaderNodeVertexColor'), nodes.new('ShaderNodeEmission'), next(o for o in nodes if o.type == 'OUTPUT_MATERIAL')
        source.layer_name = 'mark'
        links.new(source.outputs[0], glow.inputs[0])
        links.new(glow.outputs[0], end.inputs[0])
        bpy.context.scene.world = bpy.data.worlds.new('dark')
        bpy.context.scene.world.color = (0, 0, 0)
        # 縁で、となりの葉の番号と混ざらないように、1 画素に 1 点だけ撮る
        bpy.context.scene.cycles.pixel_filter_type, bpy.context.scene.cycles.filter_width = 'BOX', 0.01
    else:
        spot = np.vstack([[(0.0, 0.42)], rim])[np.array([(0, 1 + i, 1 + (i + 1) % len(rim)) for i in range(len(rim))]).ravel()]
        made.data.uv_layers.new(name='leaf').data.foreach_set('uv', np.tile(spot, (n, 1)).astype(np.float32).ravel())
        for tone in tones:
            veined(tone)
        dome('kloofendal_misty_morning_puresky', 0.10, 0)
        lamp('SUN', 3.4, (1.0, 0.92, 0.74), (-2.2, -3.0, 3.4), (0, 0, 0), 0.03)
    film(out, SIZE, (0, -6.0, 0), (0, 0, 0), 66, SAMPLES, clear=True, mist=20, plain=bool(ways))
