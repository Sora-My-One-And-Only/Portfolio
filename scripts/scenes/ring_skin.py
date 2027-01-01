"""
ELDEN RING の世界の、石・樹皮・布の肌に使う道具。GPT が描いた材質（色・高さ。まとめ方は scripts/make-ring-surfaces.py）を、塗りの質感に重ねる。
絵の色は、そのまま使わず、しみ・割れ目・明るさのむらだけを取り出す。色は、場面の光に合わせて、塗りのほうで決める。
"""
import bpy

import kit


def adder(mat):
    """質感の中に、部品を 1 つ足して、その出口を返す道具を作る。inputs の鍵は、入口の名前か番号。値には、数・色・ほかの部品の出口を渡せる"""
    nodes, link = mat.node_tree.nodes, mat.node_tree.links.new

    def add(kind, inputs=None, out=0, **settings):
        node = nodes.new(f'ShaderNode{kind}')
        for key, value in settings.items():
            setattr(node, key, value)
        for key, value in (inputs or {}).items():
            slot = next(one for one in node.inputs if one.name == key and one.enabled) if isinstance(key, str) else node.inputs[key]
            if isinstance(value, bpy.types.NodeSocket):
                link(value, slot)
            else:
                slot.default_value = value
        return node.outputs[out] if isinstance(out, int) else next(one for one in node.outputs if one.name == out and one.enabled)

    return add


def ramp(add, value, low, high, a=0.0, c=1.0):
    """value が low から high へ動く間に、a から c へ、なめらかに変わる"""
    return add('MapRange', {0: value, 1: low, 2: high, 3: a, 4: c}, interpolation_type='SMOOTHSTEP')


def mix(add, amount, a, c, kind='MIX'):
    """色を混ぜる"""
    return add('Mix', {'Factor': amount, 'A': (*a, 1) if isinstance(a, tuple) else a, 'B': (*c, 1) if isinstance(c, tuple) else c}, 'Result', data_type='RGBA', blend_type=kind)


def sums(add, kind, a, b):
    return add('Math', {0: a, 1: b}, operation=kind)


def picture(add, name, kind, at, box=0.0):
    """くり返しの絵を貼る。at は、絵 1 枚を 1 とした場所。box があれば、6 つの向きから貼り、境を、その幅で溶かす"""
    image = bpy.data.images.load(str(kit.HOME / 'textures' / f'ring_{name}' / f'{kind}.png'), check_existing=True)
    if kind != 'diff':
        image.colorspace_settings.name = 'Non-Color'
    more = {'projection': 'BOX', 'projection_blend': box} if box else {}
    return add('TexImage', {'Vector': at}, image=image, interpolation='Cubic', **more)
