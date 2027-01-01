"""
20 年、雨ざらしの鉄の塗り（The Last of Us の世界の車とバス）：描いた材質を 2 組重ねる。上は、はげて錆水の垂れた塗り、下は、さびの板。
どちらも、標志のために GPT が描いた絵をまとめたもの（scripts/make-last-surfaces.py）。1 枚の絵に焼くのは craft.py
"""
import bpy

from craft import Skin
from kit import HOME

# 絵の中の、はがれていない塗りの明るさ（リニア。着せる色が、そのまま見えるように割る）・高さ・粗さ
GREY, HIGH, ROUGH = 0.39, 0.74, 0.42


def picture(s, name, kind, at):
    """くり返しの絵を、6 つの向きから貼る。at は、絵 1 枚を 1 とした場所。上が上になるので、垂れた筋は、いつも下へ向く"""
    image = bpy.data.images.load(str(HOME / 'textures' / name / f'{kind}.png'), check_existing=True)
    if kind != 'diff':
        image.colorspace_settings.name = 'Non-Color'
    return s.add('ShaderNodeTexImage', {'Vector': at}, image=image, projection='BOX', projection_blend=0.15, interpolation='Cubic')


def weathered(name, colour, limit=0.60, low=(0.3, 1.15), chalk=0.5, wide=1.25):
    """
    塗りは、粉をふいて色があせ、下のほうと角から、さびが広がる。
    limit は、さびの広がりにくさ（小さいほど、さびだらけ）。low は、下ほどさびる高さの範囲（m）。wide は、塗りの絵 1 枚の幅（m）
    """
    s = Skin(name, colour)
    # 模様は、部品ごとではなく、車体全体で続くようにする
    s.spot = s.add('ShaderNodeNewGeometry', out='Position')
    high = s.add('ShaderNodeSeparateXYZ', {0: s.spot}, out=2)
    scaled = lambda much, slide=(0, 0, 0): s.add('ShaderNodeVectorMath', {0: s.spot, 1: (much,) * 3, 2: slide}, operation='MULTIPLY_ADD')
    # 同じはがれが、等しい間隔で並んで見えないよう、大きさの違う 2 枚を、まだらに入れ替える
    turn, near, other = s.ramp(s.noise(0.8, 3), 0.48, 0.52), scaled(1 / wide), scaled(0.71 / wide, (0.37, 0.61, 0.23))
    skin = lambda kind: s.mix(turn, picture(s, 'street_paint', kind, near), picture(s, 'street_paint', kind, other))
    rust = lambda kind: picture(s, 'street_rust', kind, scaled(1 / 0.85))

    # さびは、下のほう・角・雨の筋から広がる。絵のはがれも、そのまわりだけ（どこにでも出すと、ぶち模様に見える）。広い面の真ん中には、色のあせた塗りが残る
    field = s.math('ADD', s.noise(2.1, 10, 0.5, 0.66), s.ramp(high, low[0], low[1], 0.22, 0.0))
    field = s.math('ADD', field, s.math('MULTIPLY', s.math('SUBTRACT', s.noise((13, 13, 0.7), 5), 0.5), 0.30))
    field = s.math('ADD', field, s.math('MULTIPLY', s.ramp(s.edges(0.03), 0.02, 0.35), 0.18))
    close = s.ramp(field, limit - 0.15, limit - 0.06)
    some = lambda kind, calm: s.mix(close, (calm, calm, calm, 1), skin(kind))

    pale = tuple(c * 0.55 + 0.13 for c in colour)
    s.paint(pale, s.math('MULTIPLY', s.ramp(s.noise(1.3, 7, 0.4), 0.36, 0.68), chalk)).paint(tuple(c * 0.42 for c in colour), s.math('MULTIPLY', s.ramp(s.noise((8, 8, 0.6), 6), 0.50, 0.72), 0.45))
    seen = some('diff', GREY)
    s.colour = s.mix(some('paint', 1), seen, s.mix(1.0, s.colour, s.mix(1.0, seen, (1 / GREY,) * 3 + (1,), 'MULTIPLY'), 'MULTIPLY'))
    s.rough = some('rough', ROUGH)
    s.raise_(some('disp', HIGH), 0.0045)

    halo, core = s.ramp(field, limit - 0.060, limit + 0.015), s.ramp(field, limit, limit + 0.012)
    s.paint((0.34, 0.150, 0.050), s.math('MULTIPLY', halo, 0.60)).dull(0.90, halo)
    s.colour = s.mix(core, s.colour, rust('diff'))
    s.dull(0.95, core).raise_(s.math('MULTIPLY', core, rust('disp')), 0.0060).raise_(core, -0.0065)
    return s.grime((0.045, 0.038, 0.026), 0.14, 0.9, 7).done()
