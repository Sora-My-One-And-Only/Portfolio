"""
ARCANE CHRONICLE の世界のページの音を組み立てて、サイトに置く。
元の録音は ElevenLabs で作った、画筆・鉛筆・厚紙・薄紙・竪琴・木笛（AI Music の 输出成品/SE/主题页/arcane/）。ゲームの企画書と曲と詠唱、画面の動きを見ながら、GPT が作り、選び、切る所も大きさも決めた。
声は、ゲームの中で実際に唱えている、ルミアの詠唱（同じ所の 语音/ に、1 節ずつ写してある）。高さも速さも変えない。

ほかの世界は、1 つの録音を切って使う（make-world-sounds.py）。ここは、画面と同じで、同じ道具を何度も使い、重ねて 1 つの音にするので、別に分けた。

使い方: python scripts/make-arcane-sounds.py <元の音のフォルダ> <ffmpeg の場所> [音の名前...]   （名前を書かなければ全部）
"""
import subprocess
import sys
from pathlib import Path

import numpy as np

SOURCE, FFMPEG, ONLY = Path(sys.argv[1]), sys.argv[2], sys.argv[3:]
OUT = Path(__file__).resolve().parent.parent / 'public/audio/worlds/arcane'
RATE = 44100
# 繰り返す音の、終わりと始まりを重ねる長さと、前後の余り（world-sounds.ts の AIR_EDGE と同じ）
JOIN, EDGE = 1.2, 0.25

# 声の置き場所。声は、前と後ろの間を切り落として、丸ごと使う（切り始めは、そこからさらに切る長さ。長さと速さは見ない）
VOICE = '语音'

# 大きさは、ほかの世界と同じ目安（make-world-sounds.py の CUES）を超えないようにする。曲が静かなので、それより小さいものもある。enter だけは、声が聞き取れるように、少し上げてある
# 押したときに返す音は、押してから 0.1 秒ほどで、主な音が来るようにする（遅れると、鈍く感じる）
# 水を流す・吸いこむ音に聞こえるものは使わない。そう聞こえやすいのは、なめらかで長い、さーっという音（太い筆・早回しにしたペン）と、だんだん強くなる音。紙・木・爪のような、粒の立った短い音で作る
# 音: (全体の長さ, 終わりの消え方, 聞こえの大きさ, [重ねる録音...])
# 重ねる録音: (名前, 切り始め, 長さ, 速さ, 大きさ（dB）, 鳴り始め, {low: これより低い音を切る, high: これより高い音を切る, rise: 出だしの、ふくらむ長さ, fall: 消える長さ, pan, room: (響きの長さ, 声と比べた大きさ)})
SOUNDS = {
    # 筆先が紙にちょんと触れて、絵の具がにじむ。目次を続けてなぞるので、ごく小さくする
    'hover': (0.136, 0.04, -39.3, [
        ('tint', 0.651, 0.124, 0.986, 0.0, 0.001, {'low': 155, 'high': 4370, 'fall': 0.038, 'rise': 0.012}),
        ('petal', 0.891, 0.078, 1.37, -5.192746210115, 0.012, {'low': 90, 'high': 3750, 'fall': 0.021, 'rise': 0.003}),
    ]),
    # 筆で、はっきりと 1 点を置く。木の軸が当たる、丸い音
    'select': (0.19, 0.028, -33.7, [
        ('point', 0.466, 0.087, 0.615, -1.051325562259, 0, {'low': 196, 'high': 5280, 'fall': 0.034, 'rise': 0.004}),
        ('tickle', 0.112, 0.177, 1.165, -5.336054697869, 0.008, {'low': 176, 'high': 6800, 'fall': 0.081, 'rise': 0.009}),
    ]),
    # 柔らかい刷毛が、水彩をひと刷き引く。新しいページが見えてくる所で、弦が鳴る。こする音を硬くすると、テープをはがす音に聞こえる
    'open': (1.137, 0.18, -31.29, [
        ('palettewash', 0.016, 0.991, 1.689, -2.733542797591, 0.002, {'low': 141, 'high': 1460, 'fall': 0.183, 'rise': 0.131}),
        ('camelhair', 1.86, 0.714, 1.409, -10.964271289514, 0.1, {'low': 170, 'high': 2520, 'fall': 0.164, 'rise': 0.142}),
        ('forward', 0.007, 0.716, 0.891, -4.336226178495, 0.421, {'low': 140, 'high': 7600, 'fall': 0.285, 'rise': 0.011, 'room': [0.45, -14]}),
    ]),
    # 薄い紙を巻き戻して、低い弦に落ち着く（open は上がり、back は下りる）
    'back': (1.103, 0.153, -31.4, [
        ('leafback', 0.42, 0.553, 1.19, -0.537442928006, 0, {'low': 160, 'high': 5100, 'fall': 0.159, 'rise': 0.018}),
        ('untrace', 0.13, 0.429, 1.232, -6.19607839943, 0.163, {'low': 240, 'high': 5100, 'fall': 0.099, 'rise': 0.019}),
        ('violarest', 0.284, 0.816, 1.125, -2.974833025618, 0.47, {'low': 125, 'high': 5100, 'fall': 0.26, 'rise': 0.003, 'room': [0.48, -13]}),
    ]),
    # 紙の円盤がすべって回り、前の絵の色が消える所で、紙をいちばんはっきりこする。新しい絵を描き始める所で、筆がひと刷き。硬い音から始めると、カメラのシャッターに聞こえるので、柔らかく始める
    'turn': (0.749, 0.055, -38.44, [
        ('ricepaper', 0.219, 0.354, 1.536, -5.384354486672, 0, {'low': 270, 'high': 2280, 'fall': 0.116, 'rise': 0.037}),
        ('shadedline', 0.415, 0.66, 1.585, -4.408070174844, 0, {'low': 194, 'high': 1650, 'fall': 0.197, 'rise': 0.062}),
        ('paperarc', 0.281, 0.198, 1.052, -11.181818358696, 0.151, {'low': 287, 'high': 2180, 'fall': 0.093, 'rise': 0.064}),
        ('swivel', 0.849, 0.501, 1.182, -12.46846085887, 0.227, {'low': 268, 'high': 1560, 'fall': 0.194, 'rise': 0.123}),
        ('powderline', 0.439, 0.275, 1.367, -14.846428502616, 0.535, {'low': 462, 'high': 2240, 'fall': 0.108, 'rise': 0.059}),
    ]),
    # 封蝋に印を押すと、澄んだ竪琴が 1 つ鳴る
    'done': (0.686, 0.128, -29.8, [
        ('seal', 0.623, 0.181, 1.16, 0.0, 0.009, {'low': 90, 'high': 5700, 'fall': 0.036, 'rise': 0.003}),
        ('liftwax', 0.476, 0.242, 1.115, -7.744322865605, 0.021, {'low': 480, 'high': 8200, 'fall': 0.062, 'rise': 0.003}),
        ('success', 0.014, 0.593, 1, -6.19607839943, 0.101, {'low': 190, 'high': 6500, 'fall': 0.249, 'rise': 0.013, 'room': [0.32, -13]}),
    ]),
    # 手紙がひらりと返って、細い旋律といっしょに、風に乗って飛んでいく。薄い便箋 1 枚の重さにする（はじめの版は、紙の束が落ちる音に聞こえた）。しばらく何も鳴らさず、新しい手紙が描き直される所で、筆が 2 度触れる
    'special': (3.175, 0.096, -31.48, [
        ('fling', 0.506, 0.207, 1.129, -3.349821745875, 0, {'low': 145, 'high': 6700, 'fall': 0.061, 'rise': 0.003}),
        ('spiral', 0.313, 0.655, 1.17, -1.723722952326, 0.208, {'low': 210, 'high': 5750, 'fall': 0.107, 'rise': 0.019}),
        ('breeze', 0.618, 1.401, 1.002, -9.294117599145, 0.373, {'low': 290, 'high': 3500, 'fall': 0.582, 'rise': 0.143, 'room': [0.56, -10]}),
        ('flyleaf', 0.145, 0.698, 1.226, -13.351230801688, 0.591, {'low': 210, 'high': 3420, 'fall': 0.237, 'rise': 0.174}),
        ('tracing', 1.119, 0.557, 1.34, -18.489060772149, 1.15, {'low': 245, 'high': 2870, 'fall': 0.205, 'rise': 0.144}),
        ('newink', 0.081, 0.297, 1.13, -12.432041981037, 2.741, {'low': 210, 'high': 5400, 'fall': 0.078, 'rise': 0.013}),
        ('newink', 0.554, 0.216, 1.267, -16.478174818886, 2.979, {'low': 260, 'high': 5500, 'fall': 0.079, 'rise': 0.024}),
    ]),
    # 紙の角がこすれて止まり、弦を 1 度だけ、静かにはじく。ひとりでに鳴るので、押したときの音より柔らかくする。水を吸い上げる音に聞こえるものは使わない
    'chapter': (0.704, 0.147, -36.7, [
        ('drybookmark', 0.253, 0.394, 1.25, -4.582959767157, 0.002, {'low': 270, 'high': 4670, 'fall': 0.118, 'rise': 0.038}),
        ('silkpluck', 0, 0.7, 0.99, -4.656882678356, 0.1, {'low': 170, 'high': 3800, 'fall': 0.378, 'rise': 0.024, 'room': [0.42, -16]}),
    ]),
    # 少し厚い紙が止まり、低いほうの弦が鳴る。上の音と、順に替えて鳴らす
    'chapter-2': (0.64, 0.149, -36.75, [
        ('cedarleaf', 0.395, 0.248, 1.16, -5.596813931881, 0.009, {'low': 230, 'high': 4920, 'fall': 0.065, 'rise': 0.022}),
        ('lutenote', 0.031, 0.597, 0.999, -2.853350071375, 0.074, {'low': 142, 'high': 4460, 'fall': 0.297, 'rise': 0.012, 'room': [0.5, -14]}),
    ]),
    # 3 節の詠唱（碧水よ・逆巻け・地より穿て）は、そのままの高さと速さで聞かせる。1 周ごとに違う筆で書き、弦が 1 段ずつ高くなる。最後の節だけが前に出ないよう、少し遠くへ置く。いちばん早くページが開くときにも、言い終わる
    'enter': (3.69, 0.305, -25.7, [
        ('scribe', 0.012, 0.429, 1.132, -14.894549897934, 0.182, {'low': 220, 'high': 5100, 'fall': 0.044, 'rise': 0.026, 'pan': 0.38}),
        ('语音/geyser_fang_key_01', 0, 0.91, 1, -0.574483025238, 0.22, {'low': 78, 'high': 11500, 'fall': 0.019, 'rise': 0.003, 'room': [0.66, -14.3]}),
        ('scribe', 0.544, 0.467, 1.124, -15.597838239199, 0.537, {'low': 216, 'high': 5100, 'fall': 0.061, 'rise': 0.039, 'pan': -0.36}),
        ('pearllute', 0.002, 0.961, 0.943, -11.971989184369, 0.879, {'low': 129, 'high': 6600, 'fall': 0.43, 'rise': 0.005, 'pan': -0.094, 'room': [0.61, -11]}),
        ('scrawl', 0.27, 0.448, 1.165, -15.340077792157, 0.997, {'low': 246, 'high': 5100, 'fall': 0.068, 'rise': 0.031, 'pan': -0.52}),
        ('语音/tidal_wall_key_02', 0, 0.85, 1, -1.100481831759, 1.03, {'low': 78, 'high': 9600, 'fall': 0.02, 'rise': 0.003, 'room': [0.73, -13.3]}),
        ('scrawl', 0.88, 0.496, 1.208, -15.493814365483, 1.34, {'low': 260, 'high': 5100, 'fall': 0.059, 'rise': 0.037, 'pan': 0.48}),
        ('nock', 0.002, 1.45, 2.053, -12.110966383476, 1.692, {'low': 232, 'high': 5840, 'fall': 0.292, 'rise': 0.007, 'pan': 0.157, 'room': [0.72, -11]}),
        ('etch', 0.099, 0.505, 1.23, -15.809699709147, 1.788, {'low': 311, 'high': 4510, 'fall': 0.068, 'rise': 0.043, 'pan': 0.58}),
        ('语音/geyser_fang_key_03', 0, 1.083, 1, -3.260865258809, 1.8, {'low': 78, 'high': 6570, 'fall': 0.022, 'rise': 0.003, 'room': [0.92, -11.4]}),
        ('hale', 1.511, 1.461, 0.998, -18.344292593671, 2.101, {'low': 198, 'high': 3400, 'fall': 0.605, 'rise': 0.454, 'room': [0.97, -10]}),
        ('etch', 1.19, 0.608, 1.45, -16.026858260912, 2.146, {'low': 374, 'high': 4510, 'fall': 0.078, 'rise': 0.064, 'pan': -0.57}),
        ('silvers', 0.15, 1.523, 1.21, -26.744843366369, 2.39, {'low': 1220, 'high': 7720, 'fall': 0.588, 'rise': 0.138}),
        ('trill', 0.001, 1.119, 0.997, -11.244988743592, 2.533, {'low': 310, 'high': 6380, 'fall': 0.53, 'rise': 0.015, 'room': [0.89, -9]}),
    ]),
    # 真ん中から紙が広がるのに合わせて、低い弦から高い音へ開いていく。出ていくときにも小さく鳴るので、終わりは静かに散らす
    'arrive': (2.41, 0.361, -29.45, [
        ('soundboard', 0, 1.813, 0.885, -3.349821745875, 0.119, {'low': 104, 'high': 5120, 'fall': 0.855, 'rise': 0.069, 'room': [0.88, -10]}),
        ('ripple', 0.272, 0.734, 1.096, -8.825828589337, 0.381, {'low': 273, 'high': 4790, 'fall': 0.211, 'rise': 0.123, 'pan': -0.22}),
        ('linen', 0.229, 0.83, 0.871, -14.110675476768, 0.594, {'low': 300, 'high': 6100, 'fall': 0.338, 'rise': 0.188, 'pan': 0.28}),
        ('silkstring', 0.013, 1.812, 1.122, -7.432221398994, 0.668, {'low': 215, 'high': 3970, 'fall': 0.568, 'rise': 0.026, 'pan': -0.245, 'room': [0.95, -8]}),
        ('spangle', 0.223, 1.806, 1.3, -19.093540424267, 0.855, {'low': 880, 'high': 6900, 'fall': 0.672, 'rise': 0.191}),
        ('flint', 0.082, 1.379, 0.908, -9.924186338856, 1.024, {'low': 240, 'high': 6100, 'fall': 0.537, 'rise': 0.049, 'pan': 0.227, 'room': [0.95, -9]}),
        ('highpluck', 0.013, 1.369, 1.887, -10.574165778821, 1.462, {'low': 222, 'high': 5200, 'fall': 0.247, 'rise': 0.012, 'pan': 0.078, 'room': [0.99, -7]}),
    ]),
    # 紙の上の静けさ：紙の端がかすかにこすれ、遠くで筆が何画か書き、ごくたまに、弦の余韻が浮かぶ。読んでいる間ずっと流れるので、ほかの音よりずっと小さくし、何かが動いたように聞こえる音（歯車・紙の束・水）は入れない。低く鳴り続ける音は、波やエンジンに、風と鳥の声は、くり返しに気づきやすいので、これも入れない
    'air': (29.5, 0.04, -49.98, [
        ('manuscript', 0, 29.5, 1, 0.0, 0, {'low': 110, 'high': 6400, 'rise': 0.004, 'fall': 0.005}),
    ]),
    # 絵の具がはじけて、竪琴が駆け上がる。何節まで唱えたかで速さが変わるので、どの速さでも、技の名前を叫ぶ声とぶつからないようにする。お礼の章では、放った色が見え始める瞬間に鳴る（lib/scene/arcane-lap.ts）
    'eggs/cast': (2.32, 0.439, -26.6, [
        ('damp', 0.459, 0.214, 0.93, -3.478503945983, 0.001, {'low': 106, 'high': 5600, 'fall': 0.065, 'rise': 0.003}),
        ('bouquet', 0.091, 2.031, 1.125, -0.354575339209, 0.023, {'low': 133, 'high': 6380, 'fall': 0.491, 'rise': 0.013, 'room': [0.96, -9]}),
        ('petals', 0.216, 0.545, 1.218, -7.330630888408, 0.046, {'low': 165, 'high': 6480, 'fall': 0.184, 'rise': 0.008}),
        ('gush', 0.532, 0.521, 1.227, -11.37272471682, 0.161, {'low': 180, 'high': 5300, 'fall': 0.166, 'rise': 0.023}),
        ('shine', 0.004, 1.456, 0.838, -16.478174818886, 0.327, {'low': 1150, 'high': 6510, 'fall': 0.554, 'rise': 0.015, 'room': [0.65, -11]}),
        ('gilt', 0.972, 0.701, 0.619, -14.942939380402, 1.068, {'low': 1650, 'high': 6840, 'fall': 0.409, 'rise': 0.146, 'room': [0.73, -8.5]}),
    ]),
    # 墨の点が、紙の上でちょんと動く。耳が立つ瞬間に、押さえた弦が短くはじける。余韻を長く残すと、金属の器をたたいた音に聞こえる。泡の音は、排水口に聞こえるので使わない
    'eggs/pop': (0.358, 0.04, -34.56, [
        ('silkear', 0.073, 0.226, 1.35, -7.111228210643, 0.004, {'low': 160, 'high': 4130, 'fall': 0.089, 'rise': 0.013}),
        ('petalflex', 0.295, 0.269, 1.363, -3.185335307764, 0.123, {'low': 216, 'high': 2750, 'fall': 0.082, 'rise': 0.044}),
        ('mutedpeach', 0.021, 0.244, 1.255, -3.808805707295, 0.166, {'low': 182, 'high': 1200, 'fall': 0.114, 'rise': 0.013}),
    ]),
    # 墨のうさぎの足。1 秒に何度も鳴るので、木の硬い音を弱め、柔らかく紙に触れる音にする
    'eggs/pat': (0.129, 0.026, -36.31, [
        ('fleck', 0.281, 0.129, 1.1, -0.695965979482, 0, {'low': 142, 'high': 5580, 'fall': 0.048, 'rise': 0.004}),
        ('pad', 0.058, 0.121, 1.206, -17.788205794015, 0, {'low': 120, 'high': 4440, 'fall': 0.037, 'rise': 0.008}),
        ('puff', 0.55, 0.105, 1.061, -3.715048085362, 0.001, {'low': 154, 'high': 4290, 'fall': 0.049, 'rise': 0.003}),
    ]),
    # 絵の具の中へ飛びこむ。水が流れる音に聞こえないように、短い滴と、はねた粒だけにする（鳴るのは、紙を回して読む、幅の広い画面だけ）
    'eggs/splash': (0.626, 0.04, -30.4, [
        ('bleed', 0.102, 0.269, 0.855, -0.211003646666, 0, {'low': 150, 'high': 5790, 'fall': 0.122, 'rise': 0.003}),
        ('pigmentdip', 0.229, 0.275, 1.117, -1.535119627394, 0.02, {'low': 145, 'high': 4890, 'fall': 0.071, 'rise': 0.003}),
        ('glaze', 0.556, 0.49, 1.117, -3.41392454338, 0.038, {'low': 300, 'high': 6666, 'fall': 0.147, 'rise': 0.003}),
        ('cinder', 0.081, 0.233, 1.182, -13.351230801688, 0.218, {'low': 875, 'high': 5900, 'fall': 0.065, 'rise': 0.003}),
        ('pinprick', 0.026, 0.211, 1.73, -13.473282781425, 0.275, {'low': 248, 'high': 5400, 'fall': 0.091, 'rise': 0.003}),
    ]),
    # 手紙が竜に折られていく。折り目・紙の縁をなぞる指・もう一度折り目・翼が開く
    'eggs/fold': (1.115, 0.092, -31.38, [
        ('crease', 0.242, 0.224, 0.99, -2.853350071375, 0, {'low': 160, 'high': 6700, 'fall': 0.058, 'rise': 0.003}),
        ('creaseedge', 0.225, 0.401, 1.43, -6.19607839943, 0.087, {'low': 260, 'high': 5650, 'fall': 0.091, 'rise': 0.054}),
        ('crease', 1.211, 0.403, 1.19, -2.047458174191, 0.185, {'low': 170, 'high': 7100, 'fall': 0.076, 'rise': 0.006}),
        ('wings', 0.578, 0.769, 1.102, -3.426802069294, 0.442, {'low': 192, 'high': 6230, 'fall': 0.109, 'rise': 0.027}),
        ('wings', 1.406, 0.202, 1.29, -3.223018185255, 0.863, {'low': 145, 'high': 6120, 'fall': 0.056, 'rise': 0.014}),
    ]),
    # 薄い紙の翼が、空気を押す。紙の折れる音を前に出すと、続けて羽ばたくときに、枝が折れるように聞こえるので、風のほうを聞かせる
    'eggs/flap': (0.195, 0.05, -37.35, [
        ('wingveil', 0.296, 0.383, 1.998, -3.098039199715, 0.001, {'low': 104, 'high': 1440, 'fall': 0.072, 'rise': 0.049}),
        ('foldedpinion', 0.203, 0.136, 0.925, -8.63596551866, 0.008, {'low': 150, 'high': 3420, 'fall': 0.052, 'rise': 0.046}),
    ]),
    # 少しこもった、もう 1 つの羽ばたき。上の音と、順に替えて鳴らす
    'eggs/flap-2': (0.201, 0.049, -37.65, [
        ('softlift', 0.18, 0.251, 1.3, 0.0, 0.002, {'low': 181, 'high': 2810, 'fall': 0.075, 'rise': 0.049}),
    ]),
    # 色が線の中へ引いていく。放つとき（cast）は上がり、ここでは下りる
    'eggs/draw': (0.894, 0.197, -30.8, [
        ('curl', 0.269, 0.837, 1.426, -3.349821745875, 0.028, {'low': 175, 'high': 5410, 'fall': 0.135, 'rise': 0.042}),
        ('huefall', 0.03, 0.925, 1.125, -0.574483025238, 0.114, {'low': 196, 'high': 6100, 'fall': 0.333, 'rise': 0.058, 'room': [0.47, -11]}),
    ]),
    # 星の印を通る音。4 つで 1 オクターブ上がるので、いちばん高い音がとがらないようにし、高さは曲に合わせる
    'eggs/ting': (0.739, 0.186, -30.8, [
        ('star', 0.001, 1.356, 1.968, -1.209614947628, 0.001, {'low': 220, 'high': 6400, 'fall': 0.247, 'rise': 0.008, 'room': [0.55, -12]}),
        ('quiver', 0.003, 0.827, 1.252, -9.951457600311, 0.006, {'low': 515, 'high': 5200, 'fall': 0.213, 'rise': 0.009, 'room': [0.35, -11]}),
    ]),
}
# 声：表紙の小さなうさぎが唱える、火・水・雷・風の 3 節と、放つときに叫ぶ技の名前（lib/scene/arcane-mage.ts）。同じ言葉を何度か録ってあるうち、いちばん自然に聞こえたものを選んである
CHANTS = {
    'fire': ('martyrs_flame_key_01', 'scorching_trail_key_02', 'scorching_trail_key_03', 'scorching_trail_release'),
    'water': ('geyser_fang_key_01', 'tidal_wall_key_02', 'geyser_fang_key_03', 'geyser_fang_release'),
    'thunder': ('lightning_surge_key_01', 'judgment_thunder_key_02', 'skybolt_key_03', 'skybolt_release'),
    'wind': ('tempest_dominion_key_01', 'tempest_dominion_key_02', 'gale_impact_key_03', 'gale_impact_release'),
}
# 叫ぶ前に、大きく息を吸っている。押した瞬間に声が出るように、そこを切る（秒）
BREATH = {'scorching_trail_release': 0.33}
for spell, lines in CHANTS.items():
    for name, line, loud in zip(('1', '2', '3', 'name'), lines, (-27.5, -27, -26.5, -24)):
        SOUNDS[f'eggs/{spell}-{name}'] = (3, 0.1, loud, [(f'{VOICE}/{line}', BREATH.get(line, 0), 0, 1, 0, 0, {'low': 140, 'room': (0.35, -17)})])
STEREO = {'enter', 'arrive', 'air'}


def read(name):
    raw = subprocess.run([FFMPEG, '-v', 'error', '-i', str(next(SOURCE.glob(f'{name}.*'))), '-ac', '2', '-ar', str(RATE), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def bend(x, gain):
    """高さごとに、大きさを変える"""
    return np.fft.irfft(np.fft.rfft(x, axis=0) * gain(np.maximum(np.fft.rfftfreq(len(x), 1 / RATE), 1))[:, None], len(x), axis=0)


def loudness(x, whole=False):
    """聞こえの大きさ。低い音を弱く、2 kHz より上を少し強く見る。いちばん大きい 0.1 秒で測る（whole は、ぜんたいの平均）"""
    x = np.pad(x, ((0, RATE // 10), (0, 0)))
    power = (bend(x, lambda f: (1 + 0.58 / (1 + (1500 / f) ** 4)) / np.sqrt(1 + (60 / f) ** 4)) ** 2).sum(1)
    level = power.mean() if whole else np.convolve(power, np.ones(RATE // 10) / (RATE // 10), 'valid').max()
    return 10 * np.log10(level + 1e-12) - 0.7


def ends(x, rise, fall):
    a, b = max(1, int(rise * RATE)), max(1, min(len(x), int(fall * RATE)))
    x[:a] *= np.sin(np.linspace(0, np.pi / 2, len(x[:a])))[:, None] ** 2
    x[-b:] *= np.linspace(1, 0, b)[:, None] ** 1.6
    return x


def spoken(x):
    """声の前と後ろの間を切り落とす。息の出だしと、言い終わりの余韻は残す"""
    power = np.convolve((x ** 2).sum(1), np.ones(RATE // 100) / (RATE // 100), 'same')
    heard = np.flatnonzero(power > power.max() * 10 ** -3.6)
    return x[max(0, heard[0] - int(0.03 * RATE)):heard[-1] + int(0.12 * RATE)]


def room(x, long, level):
    """声のまわりの広さ。だんだん消えていく響きを、うしろに薄く重ねる（level は、声と比べた大きさ）"""
    n, wait = int(long * RATE), int(0.02 * RATE)
    tail = np.random.default_rng(3).standard_normal((n, 2)) * np.exp(-6.9 * np.arange(n) / n)[:, None]
    tail = np.concatenate([np.zeros((wait, 2)), bend(tail, lambda f: 1 / np.sqrt((1 + (350 / f) ** 4) * (1 + (f / 3800) ** 4)))])
    size = len(x) + len(tail)
    wet = np.fft.irfft(np.fft.rfft(x.mean(1), size)[:, None] * np.fft.rfft(tail, size, axis=0), size, axis=0)
    wet *= 10 ** ((loudness(x) + level - loudness(wet)) / 20)
    wet[:len(x)] += x
    return wet


def layer(name, start, length, speed, level, at, how):
    x = read(name)
    low, high = how.get('low', 20), how.get('high', 30000)
    # 録音には、低いうなりが入っている。切る前に落とす
    x = bend(x, lambda f: 1 / np.sqrt((1 + (low / f) ** 6) * (1 + (f / high) ** 4)))
    x = spoken(x)[int(start * RATE):] if name.startswith(VOICE) else x[int(start * RATE):int((start + length) * RATE)]
    if speed != 1:
        when = np.arange(0, len(x) - 1, speed)
        x = np.stack([np.interp(when, np.arange(len(x)), x[:, side]) for side in (0, 1)], 1)
    x = x * 10 ** ((level - 20 - loudness(x)) / 20)
    pan = how.get('pan', 0)
    if pan:
        x = x.mean(1, keepdims=True) * np.sqrt([[1 - pan, 1 + pan]])
    x = ends(x.copy(), how.get('rise', 0.003), how.get('fall', 0.02))
    return int(at * RATE), room(x, *how['room']) if 'room' in how else x


def loop(x):
    """終わりを始まりに重ねて、切れ目なく繰り返せるようにする。前後の余りは、mp3 の先頭と末尾のずれを隠すため"""
    join, edge = int(JOIN * RATE), int(EDGE * RATE)
    usual = np.sqrt((x ** 2).mean())
    x = np.tanh(x / (usual * 5)) * usual * 5
    x = x[int(0.3 * RATE):-int(0.3 * RATE)]
    fade = np.linspace(0, np.pi / 2, join)[:, None]
    body = x[join:].copy()
    body[-join:] = body[-join:] * np.cos(fade) + x[:join] * np.sin(fade)
    return np.concatenate([body[-edge:], body, body[:edge]])


def make(name):
    length, fall, target, layers = SOUNDS[name]
    parts = [layer(*one) for one in layers]
    if name == 'air':
        x = loop(parts[0][1])
    else:
        x = np.zeros((int(length * RATE), 2))
        for at, part in parts:
            x[at:at + len(part)] += part[:max(0, len(x) - at)]
        last = min(len(x), max(at + len(part) for at, part in parts))
        x = ends(x[:last], 0.002, fall)
    if name not in STEREO:
        x = np.repeat(x.mean(1, keepdims=True), 2, 1)
    x *= 10 ** ((target - loudness(x, name == 'air')) / 20)
    x *= min(1, 0.9 / np.abs(x).max())
    loud, peak = loudness(x, name == 'air'), 20 * np.log10(np.abs(x).max())
    if name not in STEREO:
        x = x[:, :1]
    file = OUT / f'{name}.mp3'
    file.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([FFMPEG, '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', str(x.shape[1]), '-i', '-', '-c:a', 'libmp3lame', '-b:a', '96k' if name in STEREO else '80k', '-map_metadata', '-1', str(file)], input=x.astype(np.float32).tobytes(), check=True)
    return f'{name:12} {len(x) / RATE:5.2f}s  loud {loud:6.1f}  peak {peak:6.1f}  {file.stat().st_size / 1024:5.1f} KB'


for one in ONLY or SOUNDS:
    print(make(one))
