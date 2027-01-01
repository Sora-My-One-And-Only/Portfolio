"""
2077 の街の、雨ざらしの塗り：はがれた外壁・雨の筋の付いたコンクリート・焼き物のタイル・はげて錆びた鉄・亜鉛の板。
描いた材質（scripts/make-cyber-coats.py が <SCENE_ASSETS>/textures/ に置いたもの）を貼り、軒や窓台の下に、雨だれを垂らす。
ページでは 1 画素が 1.3 cm ほどなので、読めるのは、はがれの形・錆水・雨の筋・目地まで。それより細かい所は作らない。
部屋の中（cyber_rooms.py）は、雨に当たらないので、cyber_parts.py の、ただの塗りのまま
"""
from craft import Skin
from cyber_parts import BAY, PAINTS, STOREY, skins
from rusting import picture

# 描いた絵の中の、傷んでいない塗りの明るさ（リニア）。着せる色が、そのまま見えるように割る
WHOLE, ENAMEL, EVEN = 0.46, 0.39, 0.46
# タイル 1 枚の幅と高さ（m）。1 間と 1 階に、ちょうど収まる数にして、隣の間と、目地が続くようにする
TILE = (BAY / 13, STOREY / 40)
RAIN, SOOT = (0.030, 0.031, 0.030), (0.045, 0.040, 0.034)


def outside(name, colour, tint=0.06):
    """壁の塗り。模様は、部品ごとではなく、壁ぜんたいで続く"""
    s = Skin(name, colour)
    s.spot = s.add('ShaderNodeNewGeometry', out='Position')
    return s.tint(tint)


def spread(s, wide, own=False):
    """絵を貼る場所。壁は、1 間・1 階ごとに、絵の違う所から取る（同じはがれが、等しい間隔で並ばないように）。own は、部品ごとに、違う所から取る"""
    if own:
        luck = s.add('ShaderNodeTexWhiteNoise', {'W': s.tone}, out='Color', noise_dimensions='1D')
    else:
        cell = s.add('ShaderNodeVectorMath', {0: s.add('ShaderNodeVectorMath', {0: s.spot, 1: (BAY, 99.0, STOREY)}, operation='DIVIDE')}, operation='FLOOR')
        luck = s.add('ShaderNodeTexWhiteNoise', {'Vector': cell}, out='Color', noise_dimensions='3D')
    return s.add('ShaderNodeVectorMath', {0: s.spot, 1: (1 / wide,) * 3, 2: luck}, operation='MULTIPLY_ADD')


def dyed(s, seen, whole):
    """塗りの色に、絵のむらを掛ける。whole は、絵の中の、傷んでいない所の明るさ"""
    return s.mix(1.0, s.colour, s.mix(1.0, seen, (1 / whole,) * 3 + (1,), 'MULTIPLY'), 'MULTIPLY')


def wept(s, amount, reach=1.5):
    """雨だれ。張り出した物（軒・窓台・室外機）の真下ほど濃く、下へ行くほど薄れる"""
    # 面の向きではなく、手前の上を見上げて、さえぎる物が近いかを調べる
    up = s.add('ShaderNodeCombineXYZ', {0: 0.0, 1: -0.55, 2: 0.83})
    over = s.add('ShaderNodeAmbientOcclusion', {'Distance': reach, 'Normal': up}, out='AO', samples=12)
    runs = s.ramp(s.noise((9.0, 9.0, 0.30), 4, 0.0, 0.62), 0.42, 0.66, 0.12, 1.0)
    k = s.math('MULTIPLY', s.math('MULTIPLY', s.ramp(over, 0.74, 0.30), runs), amount, clamp=True)
    return s.paint(RAIN, k).dull(0.55, k)


def ended(s, dirt, reach=0.30):
    """すき間の汚れを足して、できあがりにする"""
    return s.grime(SOOT, reach, dirt, grain=2.0).done()


def plaster(name, colour, wide=3.4):
    """塗りのはがれた外壁。染めるのは塗りだけで、はがれた所には、下地のモルタルがのぞく"""
    s = outside(name, colour)
    at = spread(s, wide)
    seen, there = picture(s, 'wall_paint', 'diff', at), picture(s, 'wall_paint', 'paint', at)
    under = s.mix(1.0, seen, (0.52, 0.50, 0.47, 1), 'MULTIPLY')
    s.colour = s.mix(there, under, dyed(s, seen, WHOLE))
    s.rough = picture(s, 'wall_paint', 'rough', at)
    return ended(wept(s.raise_(picture(s, 'wall_paint', 'disp', at), 0.030), 0.62), 0.45)


def cement(name, colour, kind='wall_cement', wide=2.6, deep=0.020):
    """打ち放しのコンクリート。雨の筋・気泡の穴・ざらりと欠けた所"""
    s = outside(name, colour)
    at = spread(s, wide)
    s.colour, s.rough = dyed(s, picture(s, kind, 'diff', at), EVEN), picture(s, kind, 'rough', at)
    return ended(wept(s.raise_(picture(s, kind, 'disp', at), deep), 0.70), 0.5)


def tiles(name, colour, odd, ragged=0.80):
    """焼き物のタイル。1 枚ずつ色が少し違い、まれに、あとで貼り替えた色（odd）が混ざる。弱った所では、固まってはがれ落ち、下地がのぞく"""
    s = outside(name, colour, 0.0)
    x, y, z = (s.add('ShaderNodeSeparateXYZ', {0: s.spot}, out=k) for k in range(3))
    row = s.math('DIVIDE', z, TILE[1])
    slide = s.math('MULTIPLY', s.math('FLOORED_MODULO', s.math('FLOOR', row), 2.0), 0.5)
    # 壁の面では y が、部品の横腹では x が変わらないので、足しておけば、どちらの面でも目地が立つ
    across = s.math('ADD', s.math('DIVIDE', s.math('ADD', x, y), TILE[0]), slide)
    one = s.add('ShaderNodeCombineXYZ', {0: s.math('FLOOR', across), 1: s.math('FLOOR', row)})
    luck = s.add('ShaderNodeTexWhiteNoise', {'Vector': one}, out='Value', noise_dimensions='3D')
    other = s.add('ShaderNodeTexWhiteNoise', {'Vector': s.add('ShaderNodeVectorMath', {0: one, 1: (17.3, 5.1, 2.7)}, operation='ADD')}, out='Value', noise_dimensions='3D')
    near = lambda v, size: s.math('MULTIPLY', s.math('SUBTRACT', 0.5, s.math('ABSOLUTE', s.math('SUBTRACT', s.math('FRACT', v), 0.5))), size)
    joint = s.ramp(s.math('MINIMUM', near(across, TILE[0]), near(row, TILE[1])), 0.004, 0.009, 1.0, 0.0)
    level = s.ramp(luck, 0.0, 1.0, 0.72, 1.28)
    s.colour = s.mix(1.0, s.colour, s.add('ShaderNodeCombineColor', {0: level, 1: level, 2: level}), 'MULTIPLY')
    s.paint(odd, s.ramp(other, 0.955, 0.960))
    s.rough = s.ramp(luck, 0.0, 1.0, 0.16, 0.34)
    # 目地と、はがれ落ちた所（となりどうし、まとまって落ちる）
    gone = s.ramp(s.math('ADD', s.noise((0.75, 0.75, 0.9), 4, 0.4), s.math('MULTIPLY', luck, 0.16)), ragged, ragged + 0.008)
    bed = s.mix(1.0, picture(s, 'wall_cement', 'diff', spread(s, 1.6)), (0.46, 0.43, 0.39, 1), 'MULTIPLY')
    bare = s.math('MAXIMUM', gone, s.math('MULTIPLY', joint, 0.85))
    s.colour = s.mix(bare, s.colour, bed)
    s.dull(0.92, bare).raise_(s.math('SUBTRACT', 1.0, bare), 0.012).raise_(s.math('SUBTRACT', 1.0, gone), 0.014)
    return ended(wept(s, 0.55), 0.4)


def enamel(name, colour, wide=1.7, share=0.55, rough=0.34):
    """塗った鉄。まだ塗りのそろった部品と、はげて錆水の垂れた部品（share の割合）が混ざる"""
    s = Skin(name, colour).tint(0.12)
    at = spread(s, wide, own=True)
    seen, there, worn = picture(s, 'wall_enamel', 'diff', at), picture(s, 'wall_enamel', 'paint', at), s.ramp(s.tone, 1 - share, 1.001 - share)
    pale = tuple(c * 0.62 + 0.10 for c in colour)
    s.paint(pale, s.math('MULTIPLY', s.ramp(s.noise((1.1, 1.1, 0.8), 3), 0.46, 0.76), 0.42))
    calm = s.colour
    s.colour = s.mix(there, seen, dyed(s, seen, ENAMEL))
    s.rough = picture(s, 'wall_enamel', 'rough', at)
    s.colour, s.rough = s.mix(worn, calm, s.colour), s.add('ShaderNodeMix', {0: worn, 2: rough, 3: s.rough}, data_type='FLOAT')
    s.raise_(s.math('MULTIPLY', worn, picture(s, 'wall_enamel', 'disp', at)), 0.014)
    # 角では、どの部品も塗りがうすく、さびがのぞく
    s.worn((0.16, 0.070, 0.030), 0.016, 0.75, rough=0.85, grain=9.0)
    return ended(wept(s, 0.50, 0.9), 0.55, 0.22)


def zinc(name, colour, wide=2.2):
    """亜鉛めっきの板。結晶の模様・白い粉・小さな錆水"""
    s = Skin(name, colour, metal=0.55).tint(0.10)
    at = spread(s, wide, own=True)
    s.colour, s.rough = dyed(s, picture(s, 'wall_zinc', 'diff', at), EVEN), picture(s, 'wall_zinc', 'rough', at)
    return ended(wept(s.raise_(picture(s, 'wall_zinc', 'disp', at), 0.006), 0.45, 0.9), 0.55, 0.22)


def rusted(name, wide=1.3):
    """さびきった鉄"""
    s = Skin(name, PAINTS[name][0]).tint(0.14)
    at = spread(s, wide, own=True)
    s.colour, s.rough = s.mix(1.0, picture(s, 'wall_rust', 'diff', at), (0.95, 0.90, 0.86, 1), 'MULTIPLY'), picture(s, 'wall_rust', 'rough', at)
    return ended(s.raise_(picture(s, 'wall_rust', 'disp', at), 0.016), 0.5, 0.22)


def timber(name, colour, wide=1.1):
    """雨に当たって、やせた板"""
    s = Skin(name, colour).tint(0.16)
    at = spread(s, wide, own=True)
    s.colour, s.rough = dyed(s, picture(s, 'wall_wood', 'diff', at), EVEN), picture(s, 'wall_wood', 'rough', at)
    return ended(s.raise_(picture(s, 'wall_wood', 'disp', at), 0.010), 0.5, 0.22)


def coats():
    """外に出ているもの、ぜんぶの塗り。ここで塗り直さないもの（ガラス・灯り・布・葉・ゴム）は、ただの塗りのまま"""
    made, colour = skins(), lambda name: PAINTS[name][0]
    for name in ('teal', 'ochre', 'red', 'white', 'pale'):
        made[name] = enamel(name, colour(name))
    # 細い枠や手すりに使う、黒っぽい鉄。大きな面にも着せるので、さびは、ひかえめにする
    made['steel'] = enamel('steel', (0.092, 0.097, 0.105), share=0.30, rough=0.42)
    made['zinc'], made['rust'], made['wood'] = zinc('zinc', colour('zinc')), rusted('rust'), timber('wood', colour('wood'))
    made['concrete'], made['stone'] = cement('concrete', colour('concrete')), cement('stone', (0.150, 0.155, 0.160))
    made['board'] = cement('board', (0.285, 0.280, 0.262), 'wall_board', 3.0, 0.016)
    # 壁の塗り：住まい・丸い窓の塔・ベランダの団地
    made['plaster'], made['plaster-pale'], made['plaster-green'] = plaster('plaster', (0.34, 0.320, 0.280)), plaster('plaster-pale', (0.45, 0.440, 0.405)), plaster('plaster-green', (0.335, 0.385, 0.340))
    # 壁に描いた絵。下の壁と同じ所がはがれるように、同じ場所から取る
    made['mural-red'], made['mural-ink'] = plaster('mural-red', (0.56, 0.085, 0.070)), plaster('mural-ink', (0.66, 0.62, 0.52))
    made['tile-slate'], made['tile-cream'], made['tile-brown'] = tiles('tile-slate', (0.150, 0.185, 0.200), (0.25, 0.27, 0.27)), tiles('tile-cream', (0.40, 0.375, 0.320), (0.26, 0.25, 0.235)), tiles('tile-brown', (0.165, 0.092, 0.062), (0.27, 0.165, 0.11))
    return made
