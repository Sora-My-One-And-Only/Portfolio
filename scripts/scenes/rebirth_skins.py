"""
ファイナルファンタジー VII の世界の、大剣（rebirth_sword.py）と隕石（rebirth_meteor.py）に着せる材質：鋼・真ちゅう・革・岩。
GPT が何層も重ねて描いた材質から、むら・傷・粗さ・凹凸を借り、明るさは、場面の光に合わせて、ここで決める。
剣の絵は、剣の座標で貼るので、部品をまたいでも、向きと大きさがそろう（部品は、あらかじめ剣の座標へ移しておく）。
"""
import math

import bpy

import stuffed
from craft import Skin
from pair_skins import picture

# GPT の絵の、平均の色（リニア）。これで割ると、むらだけが残る
STEEL, BRASS, HIDE, ROCK = (0.131, 0.136, 0.147), (0.248, 0.086, 0.012), (0.065, 0.010, 0.008), (0.124, 0.096, 0.081)
# 岩の明るさ（点に持たせた tone）ごとの色。谷と欠けた所は暗く、角は乾いて明るい
TONES = ((0.0, (0.030, 0.020, 0.022)), (0.32, (0.085, 0.056, 0.052)), (0.58, (0.200, 0.140, 0.120)), (0.80, (0.340, 0.255, 0.215)), (1.0, (0.500, 0.405, 0.345)))
ALONG = math.pi / 2


def begun(name, rough, metal=0.0):
    s = Skin(name, (1, 1, 1), rough, metal)
    s.spot = s.add('ShaderNodeTexCoord', out='Object')
    return s


def laid(s, of, file, at):
    """くり返しの絵を、点に持たせた場所（at。1 で、絵 1 枚分）で貼る"""
    image = bpy.data.images.load(str(stuffed.ART / of / f'{file}.png'), check_existing=True)
    if file != 's-base':
        image.colorspace_settings.name = 'Non-Color'
    return s.add('ShaderNodeTexImage', {'Vector': at}, image=image, interpolation='Cubic')


def toned(s, seen, mean, wanted, hue=0.5, much=1.0):
    """平均が、欲しい色になるように、絵のむらを掛ける。hue は、絵の中の色の違いを残す割合（0 で、明るさの違いだけ）、much は、むらの強さ"""
    grey = s.add('ShaderNodeRGBToBW', {0: seen})
    light = mean[0] * 0.2126 + mean[1] * 0.7152 + mean[2] * 0.0722
    plain = s.mix(1.0, s.add('ShaderNodeCombineXYZ', {k: grey for k in range(3)}), (*(c / light for c in wanted), 1), 'MULTIPLY')
    full = s.mix(hue, plain, s.mix(1.0, seen, (*(c / m for c, m in zip(wanted, mean)), 1), 'MULTIPLY'))
    return full if much == 1 else s.mix(much, (*wanted, 1), full)


def brushed(s, much):
    """長い向き（z）にみがいた金属：照り返しが、筋に沿って伸びる"""
    s.b.inputs['Anisotropic'].default_value = much
    s.tree.links.new(s.add('ShaderNodeTangent', direction_type='RADIAL', axis='Z'), s.b.inputs['Tangent'])


def graded(s, value, low, high, a, b):
    """粗さの絵の、暗い所と明るい所を、欲しい粗さにそろえる"""
    return s.add('ShaderNodeMapRange', {0: value, 1: low, 2: high, 3: a, 4: b}, clamp=True)


def shut(s, reach):
    """部品どうしのすき間と、くぼみが 1 になる"""
    return s.ramp(s.add('ShaderNodeAmbientOcclusion', {'Distance': reach}, out='AO', samples=12), 0.95, 0.40)


def steel(scars, marks):
    """刀身。研いだ筋は、刃に沿って走る。scars と marks は、正面から見た場所で貼る、置く所を決めた印（rebirth_sword.py の marks）"""
    s = begun('steel', 0.3, 1.0)
    scar, mark = (s.add('ShaderNodeTexImage', {'Vector': s.add('ShaderNodeTexCoord', out='UV')}, image=one, interpolation='Cubic', extension='EXTEND') for one in (scars, marks))
    gleam, honed, left = (s.add('ShaderNodeSeparateColor', {0: mark}, out=k) for k in range(3))
    place = dict(wide=1.15, slide=(0.12, 0, 0.30), turn=ALONG)
    s.colour = toned(s, picture(s, 's3-blade', 's-base', **place), STEEL, (0.53, 0.57, 0.605), 0.6, 0.45)
    s.rough = graded(s, picture(s, 's3-blade', 's-rough', **place), 0.18, 0.55, 0.20, 0.42)
    brushed(s, 0.6)
    s.paint((0.125, 0.135, 0.145), s.math('MULTIPLY', left, 0.62)).dull(0.52, left)
    s.paint((0.84, 0.88, 0.91), s.math('MULTIPLY', gleam, 0.55)).dull(0.20, gleam)
    s.colour = s.mix(s.math('MULTIPLY', honed, 0.86), s.colour, (0.82, 0.865, 0.90, 1))
    s.dull(0.17, honed)
    # 研いだ刃は鏡に近いので、地の筋をほとんど出さない
    grain = s.math('MULTIPLY', picture(s, 's3-blade', 's-height', **place), s.math('SUBTRACT', 1.0, s.math('MULTIPLY', honed, 0.9)))
    return s.raise_(grain, 0.0006).raise_(scar, 0.0022).done()


def plate(name, colour, pale, slide):
    """当て板と、ねじ：同じ鋼を、黒く焼いたもの。すき間は油で黒ずみ、角は、こすれて地金が出る"""
    s = begun(name, 0.36, 1.0)
    place = dict(wide=0.62, slide=(slide, 0, slide * 1.7), turn=ALONG)
    s.colour = toned(s, picture(s, 's3-blade', 's-base', **place), STEEL, colour, 0.8, 0.65)
    s.rough = graded(s, picture(s, 's3-blade', 's-rough', **place), 0.18, 0.55, 0.24, 0.52)
    s.raise_(picture(s, 's3-blade', 's-height', **place), 0.0014)
    grime = shut(s, 0.030)
    s.paint(tuple(c * 0.16 for c in colour), grime).dull(0.66, grime)
    rubbed = s.math('MULTIPLY', s.ramp(s.edges(0.006), 0.02, 0.22), s.ramp(s.noise(26, 5), 0.34, 0.62, 0.25, 1.0))
    return s.paint(pale, rubbed).dull(0.24, rubbed).done()


def brass():
    """つば・柄頭・穴の縁の真ちゅう。茶色くくすみ、よく当たる角だけが、金色に磨かれている。くぼみには、黒い脂"""
    s = begun('brass', 0.34, 1.0)
    place = dict(wide=0.46, slide=(0.33, 0, 0.12))
    s.colour = toned(s, picture(s, 's3-brass', 's-base', **place), BRASS, (0.47, 0.285, 0.090), 0.45)
    s.rough = graded(s, picture(s, 's3-brass', 's-rough', **place), 0.15, 0.69, 0.24, 0.62)
    s.raise_(picture(s, 's3-brass', 's-height', **place), 0.0022)
    grime = shut(s, 0.026)
    s.paint((0.040, 0.021, 0.010), s.math('MULTIPLY', grime, 0.92)).dull(0.72, grime).shine(0.35, grime)
    rubbed = s.math('MULTIPLY', s.ramp(s.edges(0.008), 0.02, 0.24), s.ramp(s.noise(22, 5), 0.30, 0.60, 0.35, 1.0))
    return s.paint((0.98, 0.70, 0.30), rubbed).dull(0.20, rubbed).done()


def leather():
    """
    柄に巻いた革。絵は、帯に沿って貼る（spot は、x が帯の幅の中の場所（m）、z が巻き始めからの長さ（m）。tone は、ひと巻きごとの濃さ）。
    上の段にもぐる側は、手の脂と土で黒ずみ、かぶさる側の縁は、すれて、下の革の色が出る。手の当たる所ほど、つやがある
    """
    s = Skin('leather', (1, 1, 1), 0.5)
    x, _, z = (s.add('ShaderNodeSeparateXYZ', {0: s.spot}, out=k) for k in range(3))
    at = s.add('ShaderNodeCombineXYZ', {0: s.math('DIVIDE', z, 0.30), 1: s.math('DIVIDE', x, 0.30)})
    s.colour = toned(s, laid(s, 's3-saddle', 's-base', at), HIDE, (0.140, 0.025, 0.017), 0.60)
    s.rough = graded(s, laid(s, 's3-saddle', 's-rough', at), 0.27, 0.73, 0.44, 0.74)
    s.raise_(laid(s, 's3-saddle', 's-height', at), 0.0008).tint(0.34)
    # 帯の幅は 6.7 cm。0 が真ん中で、下の縁が -0.033
    tucked, rim = s.ramp(x, 0.004, 0.022), s.ramp(x, -0.021, -0.031)
    s.paint((0.016, 0.006, 0.005), s.math('MULTIPLY', tucked, 0.86)).dull(0.78, tucked)
    raw = s.math('MULTIPLY', rim, s.ramp(s.noise((60, 60, 17), 5, 0.6), 0.42, 0.62))
    return s.paint((0.43, 0.215, 0.115), s.math('MULTIPLY', raw, 0.78)).dull(0.74, raw).done()


def rock():
    """
    隕石の岩：ガスの抜けた穴・貝がらのような割れ口・溶けて流れた筋・さびた割れ目。絵の中の場所（skin）と明るさ（tone）は、点に持たせる。
    谷の底の熱（heat）は、色を付けずに白く光らせる。返すのは、質感と、その光の強さを決める口
    """
    s = Skin('rock', (1, 1, 1), 0.8)
    at = s.add('ShaderNodeAttribute', out='Vector', attribute_name='skin')
    shade = s.add('ShaderNodeValToRGB', {0: s.tone})
    steps = shade.node.color_ramp.elements
    for _ in TONES[2:]:
        steps.new(0.5)
    for one, (place, colour) in zip(steps, TONES):
        one.position, one.color = place, (*colour, 1)
    s.colour = s.mix(1.0, shade, toned(s, laid(s, 's3-basalt', 's-base', at), ROCK, (1, 1, 1), 0.8), 'MULTIPLY')
    s.rough = graded(s, laid(s, 's3-basalt', 's-rough', at), 0.50, 1.0, 0.46, 0.92)
    made = s.raise_(laid(s, 's3-basalt', 's-height', at), 0.006).done()
    power = s.math('MULTIPLY', s.add('ShaderNodeAttribute', out=2, attribute_name='heat'), 1.0)
    s.tree.links.new(power, s.b.inputs['Emission Strength'])
    s.b.inputs['Emission Color'].default_value, s.b.inputs['Specular IOR Level'].default_value = (1, 1, 1, 1), 0.34
    return made, power.node.inputs[1]
