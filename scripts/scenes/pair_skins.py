"""
It Takes Two の世界の、ページの部品に着せる材質：ボタンの樹脂と、絵本の角の真ちゅう。
色は、点に塗った色（stuffed.py の sheet の tint）のまま使い、GPT が何層も重ねて描いた材質から、むら・傷・つやを借りる。絵は正面から貼り、横腹には横から貼る。
"""
import bpy

import stuffed
from craft import Skin


def begun(name, rough, metal=0.0):
    s = Skin(name, (1, 1, 1), rough, metal)
    s.spot = s.add('ShaderNodeTexCoord', out='Object')
    s.colour = s.add('ShaderNodeAttribute', attribute_name='tint')
    return s


def picture(s, of, file, wide, slide=(0, 0, 0), turn=0.0):
    """くり返しの絵。wide は、絵 1 枚の幅、slide は、ずらす幅（絵 1 枚を 1 とする）、turn は、正面から見て回す角度（ラジアン）"""
    image = bpy.data.images.load(str(stuffed.ART / of / f'{file}.png'), check_existing=True)
    if 'base' not in file:
        image.colorspace_settings.name = 'Non-Color'
    at = s.add('ShaderNodeMapping', {'Vector': s.spot, 'Location': slide, 'Rotation': (0, turn, 0), 'Scale': (1 / wide,) * 3}, vector_type='POINT')
    return s.add('ShaderNodeTexImage', {'Vector': at}, image=image, projection='BOX', projection_blend=0.2, interpolation='Cubic')


# 傷の絵の、回す角度とずらす幅。いちばんすれた所が、1 つめは左下の縁、2 つめは右上の縁に来る（言葉の入る真ん中には、来ないようにする）
WORN = ((0.5, 0.684, 0.464), (-1.1, 0.41, -0.10))


def resin(worn=0):
    """樹脂のボタン：長く使って、縁はすれ、面には細い傷が走る。傷の所は、つやがなくなり、白っぽく見える。並べて置くボタンは、worn を変えて、同じ傷に見えないようにする"""
    s = begun('resin', 0.25)
    turn, x, z = WORN[worn % len(WORN)]
    place = dict(wide=1.9, slide=(x, 0, z), turn=turn)
    hurt = s.ramp(picture(s, 's3-resin', 's-rough', **place), 0.24, 0.72)
    s.colour = s.mix(1.0, s.colour, s.mix(s.noise(2.6, 4, 1.2), (0.80, 0.80, 0.80, 1), (1.14, 1.14, 1.14, 1)), 'MULTIPLY')
    s.colour = s.mix(s.math('MULTIPLY', hurt, 0.30), s.colour, s.mix(0.40, s.colour, (1.0, 0.93, 0.84, 1)))
    s.dull(0.62, hurt).raise_(picture(s, 's3-resin', 's-height', **place), 0.0015)
    made = s.done()
    s.tree.links.new(s.math('MULTIPLY', s.math('SUBTRACT', 1.0, hurt), 0.24), s.b.inputs['Coat Weight'])
    s.b.inputs['Coat Roughness'].default_value, s.b.inputs['Specular IOR Level'].default_value = 0.10, 0.3
    return made


def brass():
    """真ちゅうの金具：くぼみと鋲のまわりは、くすんで茶色く、よく触れる縁は、磨かれて明るい。小さく写るので、細かい傷は付けない（光る粒に見える）"""
    s = begun('brass', 0.30, 0.85)
    shut = s.ramp(s.add('ShaderNodeAmbientOcclusion', {'Distance': 0.008}, out='AO', samples=12), 0.97, 0.60)
    dim = s.math('ADD', s.math('MULTIPLY', shut, 0.80), s.ramp(s.noise(46, 3, 0.8), 0.42, 0.74, 0.0, 0.55), clamp=True)
    s.colour = s.mix(dim, s.colour, s.mix(1.0, s.colour, (0.44, 0.31, 0.21, 1), 'MULTIPLY'))
    return s.paint((1.0, 0.86, 0.52), s.math('MULTIPLY', s.ramp(s.edges(0.0022), 0.03, 0.30), 0.6)).dull(0.50, dim).done()
