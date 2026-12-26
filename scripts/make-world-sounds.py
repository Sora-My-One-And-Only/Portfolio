"""ゲームの世界のページの効果音（public/audio/worlds/<世界>/<役目>.mp3）を、元の音から切り出して、長さと大きさをそろえる。

元の音は AI Music の 输出成品/SE/主题页（ElevenLabs で作ったもの。<世界>-<役目>.mp3）。
どれを使い、どこを切るかは、はじめは波形と周波数の絵で決め、あとから GPT 6.3 に、名前を伏せて聴いてもらって直した。
大きさは、人の耳の感じ方に合わせた重みを付けて測り、役目ごとの目安にそろえる。

使い方: python scripts/make-world-sounds.py <元の音のフォルダ> <ffmpeg の場所> [世界 ...]
世界を「strand/eggs」のように書くと、彩蛋の音だけを作る（ほかの音を書き直さない）
"""
import subprocess
import sys
from pathlib import Path

import numpy as np

SOURCE, FFMPEG, ONLY = Path(sys.argv[1]), sys.argv[2], sys.argv[3:]
OUT = Path(__file__).parent.parent / 'public/audio/worlds'
RATE = 44100
WORLDS = ['strand', 'cyber', 'portal', 'outer', 'well', 'ring', 'sky', 'kratos', 'pair', 'rift', 'rebirth', 'rescue', 'last']

# 役目ごとの、長さの上限（秒）・消えぎわ（秒）・大きさの目安（いちばん大きい 0.1 秒、air だけは全体の平均）
CUES = {
    'hover': (0.26, 0.14, -37), 'select': (0.55, 0.2, -28), 'open': (1.15, 0.3, -31), 'back': (0.95, 0.3, -29),
    'turn': (0.9, 0.3, -30), 'done': (1.6, 0.6, -28), 'special': (1.6, 0.5, -21), 'chapter': (2.4, 1.0, -27),
    'enter': (4.6, 1.2, -26), 'arrive': (3.4, 1.0, -28), 'air': (16, 0, -33),
}
# 彩蛋（押すと何か起きる物）の音。世界ごとに別のもので、eggs/<名前>.mp3 に書き出す。元の音は <世界>-egg-<名前>.mp3
EGGS = {
    'strand': {
        'egg-hand': (0.34, 0.2, -24), 'egg-gulp': (0.8, 0.3, -21), 'egg-flap': (0.14, 0.06, -28), 'egg-like': (0.16, 0.08, -25),
        'egg-holo': (1.0, 0.45, -27), 'egg-giggle': (1.35, 0.15, -23), 'egg-rock': (0.45, 0.22, -24),
    },
    # 旅人の合奏は、scripts/make-outer-band.py
    'outer': {
        'egg-puff': (0.6, 0.3, -23), 'egg-munch': (1.0, 0.14, -24), 'egg-crunch': (1.2, 0.12, -23), 'egg-shift': (0.86, 0.02, -23),
        'egg-nova': (5.2, 1.6, -18), 'egg-ignite': (0.35, 0.2, -27), 'egg-sizzle': (1.3, 0.7, -30),
    },
    'cyber': {
        'egg-zap': (0.6, 0.34, -22), 'egg-out': (2.35, 0.7, -19), 'egg-relay': (0.95, 0.5, -20), 'egg-hum': (1.25, 0.8, -29),
        'egg-glitch': (0.27, 0.05, -26), 'egg-say': (0.13, 0.04, -29), 'egg-drop': (0.42, 0.2, -22), 'egg-roll': (1.5, 0.5, -29),
    },
    'portal': {
        'egg-open': (1.5, 0.5, -21), 'egg-shut': (0.7, 0.35, -24), 'egg-scamper': (1.7, 0.2, -30), 'egg-ask': (0.7, 0.3, -25), 'egg-again': (0.8, 0.35, -25),
        'egg-sorry': (0.88, 0.1, -25), 'egg-step': (0.2, 0.1, -27), 'egg-fall': (0.85, 0.25, -21), 'egg-rise': (1.2, 0.15, -28), 'egg-shot': (1.1, 0.5, -19),
        'egg-glint': (1.0, 0.6, -29), 'egg-slab': (1.2, 0.3, -23), 'egg-wind': (3.7, 1.3, -23), 'egg-close': (0.6, 0.1, -21), 'egg-cake': (0.7, 0.35, -21),
    },
    'rescue': {
        'egg-hen': (1.0, 0.25, -22), 'egg-cluck': (0.5, 0.12, -27), 'egg-pick': (0.4, 0.14, -24), 'egg-gold': (1.8, 0.8, -22), 'egg-bell': (5.0, 2.4, -19),
        'egg-crowd': (1.6, 0.7, -23), 'egg-spin': (1.3, 0.08, -25), 'egg-flare': (1.2, 0.5, -21), 'egg-heh': (1.4, 0.2, -21), 'egg-key': (0.2, 0.09, -26),
        'egg-return': (1.2, 0.4, -24), 'egg-plop': (0.7, 0.3, -23), 'egg-wake': (4.1, 0.6, -21), 'egg-breach': (1.6, 0.7, -20), 'egg-gulp': (1.9, 0.25, -17),
    },
    'rift': {
        'egg-rustle': (0.47, 0.2, -37), 'egg-puff': (0.70, 0.35, -25), 'egg-snicker': (0.52, 0.12, -30), 'egg-munch': (0.14, 0.05, -29),
        'egg-grow': (0.14, 0.05, -36), 'egg-burst': (1.24, 0.4, -28), 'egg-squeak': (0.35, 0.08, -30), 'egg-ask': (0.11, 0.04, -30),
        'egg-mute': (0.42, 0.2, -25),
    },
    'ring': {
        'egg-read': (1.20, 0.6, -28), 'egg-praise': (0.80, 0.6, -28.5), 'egg-wall-hit': (0.48, 0.2, -20), 'egg-wall-gone': (1.62, 1, -28.5),
        'egg-jar-knock': (0.42, 0.18, -26), 'egg-jar-free': (1.14, 0.3, -32), 'egg-jar-hum': (0.87, 0.35, -25),
    },
    'sky': {
        'egg-snip': (0.42, 0.12, -30), 'egg-scuttle': (0.80, 0.3, -30), 'egg-all': (2.25, 0.9, -23), 'egg-flap': (0.39, 0.15, -28),
        'egg-huff': (0.27, 0.12, -27), 'egg-cough': (1.23, 0.05, -27),
    },
    'kratos': {
        'egg-throw': (0.58, 0.04, -29), 'egg-stick': (1.20, 0.04, -26.5), 'egg-recall': (0.90, 0.04, -29), 'egg-catch': (0.47, 0.04, -29),
        'egg-raven': (0.45, 0.04, -32.5), 'egg-burst': (0.86, 0.04, -26.5), 'egg-eye': (1.96, 0.04, -27), 'egg-blink': (0.29, 0.04, -31),
        'egg-snuff': (0.79, 0.04, -30),
    },
}
STEREO = {'enter', 'arrive', 'air'}
# 目安からの上げ下げ（dB）。曲と重ねて聴いて、前に出すぎたもの・埋もれたもの
LEVELS = {
    'strand-hover': 1, 'pair-hover': -2, 'outer-hover': 1, 'portal-hover': 1, 'ring-hover': -6, 'sky-hover': -6, 'kratos-hover': 1, 'rift-hover': -4, 'rebirth-hover': -6, 'rescue-hover': 2, 'last-hover': 11, 'well-hover': -1,
    'cyber-select': 9, 'pair-select': 5, 'outer-select': -2, 'portal-select': 3, 'well-select': 5, 'ring-select': -1, 'sky-select': 5, 'kratos-select': -2, 'rift-select': -3, 'rebirth-select': -1, 'last-select': 1,
    'pair-open': -2, 'outer-open': 4, 'portal-open': 8, 'well-open': -3, 'sky-open': 3, 'kratos-open': -1, 'rift-open': -1, 'rescue-open': -5, 'last-open': -1,
    'strand-back': -1, 'cyber-back': -4, 'pair-back': -6, 'outer-back': -4, 'portal-back': -2, 'well-back': 5, 'ring-back': 5, 'sky-back': 4, 'kratos-back': -7, 'rift-back': 1, 'rebirth-back': 1, 'rescue-back': 4,
    'strand-turn': -9, 'cyber-turn': 2, 'pair-turn': 1, 'outer-turn': -1, 'portal-turn': 2, 'well-turn': -3, 'ring-turn': -6, 'kratos-turn': -7, 'rift-turn': 1, 'rebirth-turn': 2, 'rescue-turn': 5, 'last-turn': -2,
    'strand-done': 1, 'cyber-done': -4, 'pair-done': 5, 'outer-done': 5, 'portal-done': 5, 'well-done': -9, 'ring-done': -2, 'kratos-done': -3, 'rift-done': 4, 'rebirth-done': -4, 'rescue-done': -5, 'last-done': 11,
    'strand-special': -5, 'well-special': -10, 'last-special': 4, 'ring-special': -3,
    'strand-chapter': 3, 'cyber-chapter': -1, 'outer-chapter': 7, 'sky-chapter': -5, 'kratos-chapter': -3, 'rebirth-chapter': -5, 'rescue-chapter': -7, 'last-chapter': -4, 'portal-chapter': -4,
    'strand-enter': 6, 'pair-enter': -7, 'outer-enter': 1, 'portal-enter': -3, 'well-enter': 6, 'ring-enter': 2, 'sky-enter': 1, 'kratos-enter': -8, 'rift-enter': -10, 'rebirth-enter': 3, 'rescue-enter': -2, 'last-enter': -6, 'sora-enter': 6,
    'strand-arrive': 9, 'cyber-arrive': -1, 'pair-arrive': 4, 'portal-arrive': 1, 'ring-arrive': 9, 'sky-arrive': -5, 'kratos-arrive': -6, 'rift-arrive': -5, 'rebirth-arrive': 4, 'rescue-arrive': -7, 'last-arrive': -6, 'sora-arrive': 9,
    'pair-air': -10, 'outer-air': -4, 'well-air': -2, 'ring-air': -4, 'kratos-air': -4, 'rebirth-air': -8, 'rescue-air': -5, 'last-air': -3,
}
# 途中だけの上げ下げ：[(切り出したあとの秒, dB), ...]。間は、なめらかにつなぐ
SHAPES = {
    'last-arrive': [(0.5, -7), (0.8, 0)], 'sky-chapter': [(0, -20), (0.35, 0)], 'rebirth-chapter': [(0, -30), (0.33, 0)], 'kratos-chapter': [(0, -30), (0.35, 0)], 'rescue-open': [(0.12, -2), (0.2, 0)],
}
# 背景の音の、つなぎ目を重ねる長さと、前後に付ける余り（秒）。余りは lib/audio/world-sounds.ts の AIR_EDGE とそろえる
JOIN, EDGE = 1.2, 0.25

# 自動で決めた切り方では合わないもの：(始まり, 長さ, 速さ, 消えぎわ)。None は自動のまま。速さは、高さも一緒に変わる。消えぎわは、役目の目安と違うときだけ書く
# 押したときに返す音は、押してから 0.1 秒ほどで主な音が来るように、始まりを詰める（遅れると、鈍く感じる）
CUTS = {
    'cyber-hover': (0.36, 0.12, 1), 'outer-hover': (None, 0.36, 1), 'last-hover': (None, 0.5, 1),
    'rescue-hover': (0.03, 0.14, 1), 'rebirth-hover': (0.0, 0.16, 1, 0.05),
    'ring-hover': (0.02, 0.085, 0.5, 0.05), 'portal-hover': (0.98, 0.2, 1),
    'cyber-select': (0.0, 0.34, 1), 'last-select': (0.44, 0.22, 1), 'outer-select': (0.46, 0.3, 1), 'pair-select': (0.2, 0.28, 1),
    'portal-select': (0.2, 0.24, 1), 'rescue-select': (0.62, 0.17, 1), 'strand-select': (0.43, 0.2, 1), 'strand-back': (0.42, 0.67, 1), 'rebirth-select': (0.27, 0.3, 1),
    'rift-back': (0.36, 1.0, 1), 'last-back': (0.9, 0.5, 1), 'rescue-back': (0.5, 0.75, 1), 'ring-back': (1.0, 0.5, 1), 'sky-back': (0.98, 0.45, 1),
    'pair-turn': (1.36, 0.32, 1), 'last-turn': (1.3, 0.46, 1),
    'ring-turn': (0.34, 0.42, 1, 0.07),
    'sky-turn': (0.45, 0.7, 1), 'outer-special': (0.14, 1.2, 1), 'sky-special': (0.2, 1.4, 1),
    'pair-chapter': (2.2, 1.6, 1), 'rescue-chapter': (0.0, 3.0, 1), 'last-chapter': (1.1, 2.0, 1), 'cyber-chapter': (0.24, 1.9, 1),
    'kratos-chapter': (0.85, 2.7, 0.84, 1.4), 'strand-chapter': (0.4, 3.0, 1),
    'strand-enter': (0.75, 3.4, 1), 'rebirth-enter': (1.0, 3.4, 1), 'sora-enter': (1.0, 2.6, 1), 'sora-arrive': (0.36, 0.8, 1),
    'strand-turn': (None, 0.65, 0.89, 0.12), 'kratos-select': (None, 0.46, 0.84),
    'ring-chapter': (None, 2.1, 0.817), 'pair-enter': (None, 3.7, 1, 0.6),
    'strand-egg-flap': (0.0, 0.13, 1), 'strand-egg-like': (0.085, 0.15, 1),
    'strand-egg-holo': (0.0, 1.0, 1), 'strand-egg-giggle': (0.09, 1.3, 1),
    'outer-egg-nova': (0.55, 5.2, 1),
    'cyber-egg-zap': (0.0, 0.6, 1), 'cyber-egg-relay': (0.0, 0.95, 1), 'cyber-egg-hum': (0.33, 1.25, 1),
    'cyber-egg-glitch': (0.0, 0.27, 1),
    'portal-egg-shut': (0.0, 0.7, 1), 'portal-egg-scamper': (0.25, 1.7, 1), 'portal-egg-ask': (0.0, 0.7, 1), 'portal-egg-again': (0.0, 0.8, 1),
    'portal-egg-sorry': (0.1, 0.87, 1), 'portal-egg-step': (0.45, 0.2, 1), 'portal-egg-fall': (0.11, 0.85, 1), 'portal-egg-rise': (0.15, 1.2, 1), 'portal-egg-shot': (0.0, 1.1, 1),
    'portal-egg-glint': (0.0, 1.0, 1), 'portal-egg-slab': (0.3, 1.2, 1), 'portal-egg-close': (0.3, 0.6, 1),
    'rescue-egg-hen': (0.44, 0.75, 1), 'rescue-egg-cluck': (0.42, 0.36, 1), 'rescue-egg-pick': (0.12, 0.34, 1), 'rescue-egg-gold': (0.1, 1.8, 1), 'rescue-egg-bell': (0.0, 4.9, 1),
    'rescue-egg-spin': (0.19, 1.16, 1), 'rescue-egg-flare': (0.24, 1.2, 1), 'rescue-egg-heh': (0.28, 1.12, 0.9), 'rescue-egg-key': (0.06, 0.18, 1),
    'rescue-egg-return': (0.16, 1.16, 1),
    # 聴いて合わなかったので、作り直したもの
    'ring-open': (0.05, 0.79, 0.891, 0.08), 'ring-done': (0, 1.36, 0.749, 0.2), 'kratos-hover': (0.082, 0.069, 0.891, 0.03),
    'strand-open': (0.06, 0.54, 0.794, 0.08), 'strand-hover': (0, 0.067, 0.667, 0.03),
    'cyber-turn': (0, 0.335, 1.122, 0.08), 'cyber-enter': (0.025, 3.11, 1.059, 0.2), 'portal-turn': (0.233, 0.192, 0.749, 0.08),
    'outer-chapter': (0.06, 2.22, 0.944, 0.2), 'pair-hover': (0.05, 0.409, 1.335, 0.08),
    'pair-open': (0.18, 0.86, 1.122, 0.08), 'outer-egg-sizzle': (0.065, 1.081, 1.0, 0.08), 'outer-egg-puff': (0.065, 0.498, 1.0, 0.08),
    'rift-hover': (0.016, 0.197, 0.891, 0.03), 'rebirth-turn': (0.042, 0.734, 0.891, 0.08), 'ring-select': (0.005, 0.23, 0.891, 0.08),
    'rescue-egg-plop': (0.018, 0.7, 0.944, 0.08),
    'last-open': (0.07, 0.73, 1.0, 0.08), 'last-arrive': (None, 2.35, 1, 0.7),
    'cyber-done': (0.01, 0.5, 1, 0.3), 'rift-turn': (0.01, 0.47, 0.794, 0.08),
    # GPT 6.3 が ElevenLabs で作り直したもの。水を流す・吸いこむ・飲みこむように聞こえる音を、画面の説明を見せずに点を付けて外した
    'strand-egg-rock': (0.088, 0.457, 0.749), 'strand-egg-gulp': (0.018, 0.901, 0.891), 'strand-egg-hand': (0.016, 0.423, 1, 0.17), 'rescue-egg-wake': (0.13, 3.8, 0.944),
    'rescue-egg-breach': (0.00455, 1.647, 0.944), 'rescue-egg-gulp': (0.166, 0.687, 0.841), 'rescue-egg-crowd': (0.932, 0.737, 1, 0.29), 'sky-enter': (0.216, 3.335, 1, 0.5),
    'last-enter': (1.6, 2.648, 1, 0.15), 'kratos-turn': (0.083, 0.826, 1), 'well-open': (0.054, 1.22, 1.06), 'well-turn': (0.188, 0.434, 0.891, 0.19), 'portal-arrive': (0, 0.958, 1, 0.38),
    'portal-egg-wind': (0, 3.88, 1), 'portal-egg-cake': (0.06, 0.359, 1, 0.14), 'portal-egg-open': (0.079, 0.706, 1, 0.28), 'outer-egg-crunch': (0, 1.153, 1),
    'rift-enter': (0.02, 1.583, 0.53, 0.3), 'rift-arrive': (0.082, 1.246, 1, 0.5), 'portal-chapter': (0, 0.759, 0.891, 0.34), 'well-hover': (0, 0.1595, 0.891, 0.07),
    'ring-special': (0.103, 1.075, 0.5), 'rebirth-open': (0, 1.1, 0.891), 'rebirth-air': (0.1, 13.25, 1), 'rift-air': (6.8, 13.1, 1), 'rescue-air': (0, 14, 1), 'kratos-air': (7.9, 11.9, 1),
    'strand-air': (8.3, 11.6, 1), 'ring-air': (4.6, 9.6, 1), 'cyber-egg-out': (0.0687, 2.389, 1), 'cyber-egg-say': (0, 0.1449, 1.12), 'cyber-egg-drop': (0.352, 0.4563, 0.841),
    'cyber-egg-roll': (0.203, 1.361, 1.12, 0.48),
    'rift-egg-rustle': (0.081, 0.472, 1), 'rift-egg-puff': (0.18, 0.7, 1), 'rift-egg-snicker': (0.395, 0.524, 1), 'rift-egg-munch': (0.061, 0.139, 1), 'rift-egg-grow': (0.008, 0.151, 1.06),
    'rift-egg-squeak': (0.094, 0.311, 0.891), 'rift-egg-ask': (0.059, 0.116, 1.06), 'rift-egg-mute': (0.007, 0.3744, 0.891), 'ring-egg-read': (0, 1.07, 0.891),
    'ring-egg-praise': (0.0648, 0.71, 0.891), 'ring-egg-wall-gone': (0.912, 1.018, 0.63), 'ring-egg-jar-knock': (0.004, 0.396, 0.944), 'ring-egg-jar-free': (0, 1.14, 1),
    'ring-egg-jar-hum': (0.0032, 0.978, 1.12), 'sky-egg-snip': (0.018, 0.3925, 0.944), 'sky-egg-scuttle': (0.0865, 0.7993, 1), 'sky-egg-all': (0.00175, 2.249, 1),
    'sky-egg-flap': (0.0353, 0.5179, 1.33), 'sky-egg-huff': (0.0863, 0.3083, 1.12),
}
# 使わない音（lib/audio/world-sounds.ts の HUSHED）
UNUSED = {'strand-arrive'}
# いくつか重ねて作るもの：全体の長さと、[(音, 始まり, 長さ, 速さ, 大きさ, 鳴り始め, 残す高さ, 消える長さ), ...]。速さが負なら逆向き。残す高さ（下, 上）は、低い音や高い音を落とすときだけ書く
MIXES = {
    # 斧が回りながら戻ってくる音は、振る音を 3 つ重ね、最後に、つかむ音を合わせる
    'kratos-special': (1.4, [('旧版/rebirth-turn', 0.0, 0.5, 1.9, 0.18, 0.0), ('旧版/rebirth-turn', 0.0, 0.5, 2.0, 0.3, 0.17), ('旧版/rebirth-turn', 0.0, 0.5, 2.1, 0.46, 0.33), ('kratos-special', 0.52, 0.5, 1, 1, 0.5)]),
    # 録音は 1 つの高さだけなので、曲の調（ハ長調）に合わせて、ソからドへ上がる 2 つの音にする
    'sky-done': (1.2, [('sky-done', 0.073, 0.6, 0.663, 0.8, 0.0), ('sky-done', 0.073, 0.6, 0.885, 1, 0.17)]),
    # 指したときも、同じ琴を、ごく短く
    'sky-hover': (0.1, [('sky-done', 0.073, 0.13, 1.327, 1, 0.0)]),
    # やわらかい風に、風鈴が 3 つだけ揺れる
    'sky-chapter': (1.9, [('sky-chapter', 0.05, 1.85, 1, 0.55, 0.0, (300, 5000)), ('sky-done', 0.073, 0.6, 1.327, 0.42, 0.35), ('sky-done', 0.073, 0.6, 1.77, 0.35, 0.62), ('sky-done', 0.073, 0.6, 1.49, 0.29, 1.0)]),
    # 星が縮んで、静かに開き、奥で低くうなる。記憶が巻きもどる所では、木の弦を逆さに鳴らす
    'outer-enter': (3.4, [
        ('outer-enter', 0.363, 2.6, 0.749, 0.8, 0.0, (1, 2600)), ('outer-egg-nova', 1.2, 3.4, 1, 0.75, 0.0, (1, 300)),
        ('outer-done', 0.0, 0.5, -1, 0.31, 1.5), ('outer-done', 0.0, 0.5, -1.5, 0.22, 2.02), ('outer-done', 0.0, 0.5, -2, 0.14, 2.4)]),
    # 古いラジオの、目盛りの付いたつまみ
    'outer-turn': (0.3, [('outer-turn', 0.13, 0.2, 0.84, 1, 0.0, (200, 9000))]),
    # 綿あめに火が付いて、ぱちぱち、はぜる
    'outer-egg-ignite': (0.7, [('outer-egg-ignite', 0.2, 0.3, 1, 1, 0.0), ('outer-egg-sizzle', 0.065, 0.7, 1, 0.35, 0.05, (700, 15000))]),
    # 月が場所を替える。いちばん尖った高さは落とす
    'outer-egg-shift': (0.86, [('outer-egg-shift', 0.5, 0.86, 1, 1, 0.0, (1, 3800))]),
    # ひと口かじって、満足した声を、小さく短く
    'outer-egg-munch': (0.75, [('outer-egg-munch', 0.36, 0.12, 1, 0.25, 0.0), ('outer-egg-munch', 0.56, 0.5, 1.45, 1, 0.1)]),
    # 卵を見つけたときの音は、低く、丸くして、洞の奥へ散らす
    'well-special': (2.4, [('well-special', 0.000, 1.6, 0.667, 1, 0.0, (1, 3500))]),
    # 殻が割れて、暗い洞の奥で、かすかに響く
    'well-arrive': (2.2, [('well-arrive', 0.079, 0.17, 1.498, 1, 0.0), ('well-arrive', 0.229, 2.25, 1.498, 0.06, 0.1, (1, 520))]),
    # 留め金が軽く触れてから、詰め物の上に落ちる
    'rescue-turn': (0.45, [('rescue-select', 0.62, 0.07, 1.4, 0.3, 0.0, (1500, 12000)), ('rescue-turn', 0.064, 0.36, 1, 1, 0.045)]),
    # 真鍮の重いボタンに、水晶の響きが、ほんの少し付いてくる
    'rift-select': (0.3, [('rift-select', 0.014, 0.145, 0.841, 1, 0.0), ('rift-hover', 0.016, 0.197, 0.75, 0.2, 0.012)]),
    # 霧のようなやわらかい風の中に、ガラスの響きが 2 つ浮かぶ
    'rebirth-chapter': (2.1, [('rebirth-chapter', 0.3, 1.9, 0.944, 0.45, 0.0, (300, 4000)), ('rebirth-done', 0.0, 0.6, 0.5, 0.55, 0.45, (1, 2600)), ('rebirth-done', 0.0, 0.6, 0.667, 0.28, 0.9, (1, 2600))]),
    # 目が覚めると、そばで火がはぜていて、だれかが弦を 1 本はじく
    'outer-arrive': (1.8, [('outer-egg-sizzle', 0.065, 1.6, 1, 0.8, 0.0), ('outer-done', 0.0, 0.7, 0.75, 0.3, 0.35, (1, 1500))]),
    # 開けるときのファスナーを、逆にすべらせて、最後に留め金がかかる
    'pair-back': (0.8, [('pair-open', 0.42, 0.48, -1.06, 1, 0.0, (1200, 14000)), ('pair-back', 0.765, 0.1, 0.8, 2.02, 0.42, (1200, 14000))]),
    # 糸が、上から順に切れて（張った弦を、ごく短くはじいた音）、布がふわりと落ちる
    'pair-arrive': (1.7, [
        ('outer-hover', 0.0, 0.3, 2.4, 0.5, 0.0), ('outer-hover', 0.0, 0.3, 2.14, 0.5, 0.09), ('outer-hover', 0.0, 0.3, 1.9, 0.5, 0.2),
        ('outer-hover', 0.0, 0.3, 1.6, 0.55, 0.36), ('pair-arrive', 0.3, 1.0, 1.122, 1, 0.42)]),
    # 絵に合わせる：扉がきしみながら閉まり（1.5 秒）、向こうから 2 度たたかれる（2.0 秒と 2.42 秒）
    'rescue-enter': (4.0, [
        ('rescue-enter-creak', 0.04, 0.79, 0.75, 0.3, 0.42), ('rescue-enter', 0.0, 0.8, 0.891, 0.9, 1.47),
        ('rescue-enter', 2.035, 0.38, 0.891, 0.85, 1.98), ('rescue-enter', 2.435, 0.9, 0.891, 0.9, 2.4)]),
    # 落ちていく間、絵の中で穴をくぐるたびに（1.49・2.07・2.66 秒）、はじめの風を、少しずつ高く、遠くして重ねる
    'portal-enter': (3.7, [('portal-enter', 0.159, 3.4, 1, 1, 0.0), ('portal-enter', 0.159, 0.6, 1.19, 0.5, 1.13), ('portal-enter', 0.159, 0.6, 1.41, 0.46, 1.77), ('portal-enter', 0.159, 0.6, 1.68, 0.42, 2.41)]),
    # 「啵」とはじけて、小さな歓声が散る
    'rift-egg-burst': (1.24, [
        ('rift-egg-pop', 0.13, 0.135, 0.891, 0.9, 0),
        ('rift-egg-cheer', 0.0508, 1.16, 1, 0.34, 0.08),
    ]),
    # 手のひらの乾いた音の下に、石の重さを足す
    'ring-egg-wall-hit': (0.48, [('ring-egg-wall-thud', 0, 0.48, 1, 0.667, 0), ('ring-egg-wall-hit', 0.148, 0.36, 0.944, 1, 0)]),
    # 小さな火が「ぷっ」と出て、すぐに 2 回せきこむ
    'sky-egg-cough': (1.226, [('sky-egg-fire', 0, 0.32, 1.189, 1.06, 0, None, 0.16), ('sky-egg-cough', 0.035, 1.07, 1.1554, 1, 0.3, None, 0.05)]),
    # 重い斧が板を離れて、回りながら遠ざかる
    'kratos-egg-throw': (0.5842, [
        ('kratos-egg-iron', 0, 0.098, 0.817, 0.81, 0.014, (216, 5450), 0.044),
        ('kratos-egg-wood', 0, 0.117, 0.8909, 1, 0, (120, 4600), 0.051),
        ('kratos-egg-lift', 0.018, 0.121, 0.9885, 0.51, 0, (250, 6200), 0.048),
        ('kratos-egg-timber', 0, 0.11, 1, 0.74, 0.006, (68, 1280), 0.052),
        ('kratos-egg-steel', 0.001, 0.068, 0.8625, 0.33, 0.159, (530, 3900), 0.035),
        ('kratos-egg-blade', 0.171, 0.095, 1.041, 0.55, 0.149, (525, 3680), 0.033),
        ('kratos-egg-steel-2', 0.003, 0.071, 0.8955, 0.2007, 0.327, (505, 4150), 0.035),
        ('kratos-egg-blade-2', 0.17, 0.095, 1.055, 0.329, 0.318, (530, 3900), 0.036),
        ('kratos-egg-steel', 0.001, 0.073, 0.8487, 0.1728, 0.498, (510, 3750), 0.039),
        ('kratos-egg-blade', 0.173, 0.097, 1.029, 0.288, 0.49, (530, 3840), 0.033),
    ]),
    # 厚い板に深く刺さって、まわりに、うっすらと霜が張る
    'kratos-egg-stick': (1.199, [
        ('kratos-egg-stick-wood', 0.002, 0.267, 0.7711, 1, 0, None, 0.128),
        ('kratos-egg-stick-wood-2', 0.095, 0.197, 0.8909, 0.92, 0, None, 0.094),
        ('kratos-egg-stick-wood-3', 0.003, 0.32, 0.7937, 0.6, 0.004, None, 0.15),
        ('kratos-egg-stick-ice', 0.094, 1.05, 0.9576, 0.133, 0.103, None, 0.322),
    ]),
    # 板の繊維が裂けて抜け、回りながら戻って、革の手袋に収まる
    'kratos-egg-recall': (0.898, [
        ('kratos-egg-wood-2', 0.048, 0.121, 0.9223, 0.4512, 0.005, (117, 6200), 0.053),
        ('kratos-egg-splinter', 0.101, 0.146, 1.066, 0.376, 0, (257, 6400), 0.044),
        ('kratos-egg-steel', 0.005, 0.059, 1, 0.1504, 0.04, (485, 4750), 0.027),
        ('kratos-egg-steel', 0.001, 0.073, 0.8487, 0.129, 0.157, (510, 3750), 0.039),
        ('kratos-egg-blade', 0.173, 0.097, 1.029, 0.215, 0.149, (530, 3840), 0.033),
        ('kratos-egg-steel-2', 0.003, 0.071, 0.8955, 0.1476, 0.33, (505, 4150), 0.035),
        ('kratos-egg-blade-2', 0.17, 0.095, 1.055, 0.242, 0.321, (530, 3900), 0.036),
        ('kratos-egg-steel', 0.001, 0.068, 0.8625, 0.237, 0.501, (530, 3900), 0.035),
        ('kratos-egg-blade', 0.171, 0.095, 1.041, 0.395, 0.491, (525, 3680), 0.033),
        ('kratos-egg-catch', 0.071, 0.232, 0.8655, 1, 0.63, (59, 7500), 0.096),
        ('kratos-egg-timber-2', 0, 0.188, 0.9013, 0.71, 0.636, (65, 1280), 0.092),
        ('kratos-egg-mitt', 0.006, 0.117, 0.8655, 0.58, 0.63, (174, 6800), 0.047),
        ('kratos-egg-iron', 0, 0.104, 0.7711, 0.34, 0.642, (280, 4290), 0.061),
    ]),
    # 飛んで戻った斧が、0.2 秒で、革の手袋に収まる
    'kratos-egg-catch': (0.468, [
        ('kratos-egg-steel', 0.001, 0.068, 0.8625, 0.2772, 0.01, (530, 3900), 0.035),
        ('kratos-egg-blade', 0.171, 0.095, 1.041, 0.462, 0, (525, 3680), 0.033),
        ('kratos-egg-catch', 0.071, 0.232, 0.8655, 1, 0.2, (59, 7500), 0.096),
        ('kratos-egg-timber-2', 0, 0.188, 0.9013, 0.71, 0.206, (65, 1280), 0.092),
        ('kratos-egg-mitt', 0.006, 0.117, 0.8655, 0.58, 0.2, (174, 6800), 0.047),
        ('kratos-egg-iron', 0, 0.104, 0.7711, 0.34, 0.212, (280, 4290), 0.061),
    ]),
    # 低く、かすれた、ひと声
    'kratos-egg-raven': (0.4498, [
        ('kratos-egg-blackbird', 0.07, 0.357, 0.7937, 1, 0, (290, 6450), 0.104),
        ('kratos-egg-rook', 0.035, 0.164, 0.7937, 0.27, 0.006, (860, 5300), 0.089),
    ]),
    # やわらかく散って、乾いた羽が舞い落ちる
    'kratos-egg-burst': (0.8605, [
        ('kratos-egg-burst-pat', 0.086, 0.178, 0.917, 1, 0, (145, 2100), 0.065),
        ('kratos-egg-down', 0.114, 0.222, 0.8655, 0.44, 0.016, (560, 5900), 0.076),
        ('kratos-egg-burst-feather', 0.293, 0.184, 1.091, 0.365, 0.163, (670, 7200), 0.069),
        ('kratos-egg-down', 0.337, 0.156, 1.122, 0.193, 0.302, (870, 5500), 0.073),
        ('kratos-egg-burst-feather', 0.484, 0.188, 0.9715, 0.201, 0.459, (850, 7300), 0.085),
        ('kratos-egg-down', 0.472, 0.169, 1.059, 0.147, 0.701, (825, 6500), 0.093),
    ]),
    # 古い板が、ゆっくり押し広げられ、奥で、かすかに地が鳴る
    'kratos-egg-eye': (1.964, [
        ('kratos-egg-eye-wood', 0.55, 0.556, 0.6484, 1, 0, None, 0.35),
        ('kratos-egg-eye-wood-2', 0.871, 1.31, 0.7278, 0.67, 0.162, None, 0.62),
        ('kratos-egg-eye-stone', 0.018, 1.57, 0.817, 0.335, 0.042, None, 0.7),
    ]),
    # 厚い板が 2 枚、合わさって、また離れる
    'kratos-egg-blink': (0.2938, [
        ('kratos-egg-blink', 0.133, 0.18, 0.8655, 1, 0, None, 0.083),
        ('kratos-egg-hide', 0.118, 0.1, 1.059, 0.3, 0.006, (900, 6000), 0.05),
        ('kratos-egg-fold', 0.378, 0.185, 1.122, 0.36, 0.129, (640, 6900), 0.065),
    ]),
    # 冷たい息が吹きつけて、火がばたつく
    'kratos-egg-snuff': (0.7861, [
        ('kratos-egg-snuff-fire', 0.228, 0.2, 1.059, 1, 0, None, 0.12),
        ('kratos-egg-snuff-fire-2', 0.006, 0.657, 0.9439, 0.62, 0.09, None, 0.354),
        ('kratos-egg-snuff-air', 0.379, 0.3, 0.6674, 0.3, 0, (0, 4000), 0.25),
    ]),
}


def read(name):
    raw = subprocess.run([FFMPEG, '-v', 'error', '-i', str(SOURCE / f'{name}.mp3'), '-ac', '2', '-ar', str(RATE), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def weigh(x):
    """耳の感じ方の重み（低い音を弱く、2 kHz より上を少し強く）を付けた、大きさの 2 乗"""
    spectrum = np.fft.rfft(x, axis=0)
    f = np.fft.rfftfreq(len(x), 1 / RATE)[:, None]
    low = 1 / np.sqrt(1 + (60 / np.maximum(f, 1)) ** 4)
    high = 1 + 0.58 / (1 + (1500 / np.maximum(f, 1)) ** 4)
    return (np.fft.irfft(spectrum * low * high, len(x), axis=0) ** 2).sum(1)


def loudness(x, whole):
    power = weigh(np.pad(x, ((0, RATE // 10), (0, 0))))
    level = power.mean() if whole else np.convolve(power, np.ones(RATE // 10) / (RATE // 10), 'valid').max()
    return 10 * np.log10(level + 1e-12) - 0.7


def onset(x):
    """聞こえ始める少し手前"""
    level = np.sqrt(np.convolve((x ** 2).sum(1), np.ones(220) / 220, 'same'))
    return max(0, np.argmax(level > level.max() * 0.02) / RATE - 0.012)


def cut(x, start, length, speed=1):
    piece = x[int(start * RATE):int((start + length) * RATE)]
    if speed == 1:
        return piece
    at = np.arange(0, len(piece) - 1, speed)
    return np.stack([np.interp(at, np.arange(len(piece)), piece[:, side]) for side in (0, 1)], 1)


def between(x, low, high=RATE):
    """この高さの間の音だけを残す"""
    f = np.maximum(np.fft.rfftfreq(len(x), 1 / RATE), 1)[:, None]
    return np.fft.irfft(np.fft.rfft(x, axis=0) / np.sqrt((1 + (low / f) ** 8) * (1 + (f / high) ** 6)), len(x), axis=0)


def loop(x):
    """終わりを始まりに重ねて、切れ目なく繰り返せるようにする。前後の余りは、mp3 の先頭と末尾のずれを隠すため"""
    join, edge = int(JOIN * RATE), int(EDGE * RATE)
    # たき火のはぜる音のように、飛び抜けて大きい瞬間だけを、なめらかに抑える
    usual = np.sqrt((x ** 2).mean())
    x = np.tanh(x / (usual * 6)) * usual * 6
    fade = np.linspace(0, np.pi / 2, join)[:, None]
    body = x[join:].copy()
    body[-join:] = body[-join:] * np.cos(fade) + x[:join] * np.sin(fade)
    return np.concatenate([body[-edge:], body, body[:edge]])


def make(world, cue):
    name = f'{world}-{cue}'
    longest, fade, target = CUES.get(cue) or EGGS[world][cue]
    target += LEVELS.get(name, 0)
    if name in MIXES:
        whole, parts = MIXES[name]
        x = np.zeros((int(whole * RATE), 2))
        for part, start, length, speed, level, at, *more in parts:
            keep, fall = [*more, None, None][:2]
            piece = cut(read(part), start, length, abs(speed))[::1 if speed > 0 else -1]
            piece = between(piece, *keep) if keep else piece
            piece = piece / np.abs(piece).max() * level
            piece[:88] *= np.linspace(0, 1, 88)[:, None]
            tail = int(fall * RATE) if fall else 1300
            piece[-tail:] *= np.linspace(1, 0, tail)[:, None] ** (1.6 if fall else 1)
            begin = int(at * RATE)
            x[begin:begin + len(piece)] += piece[:len(x) - begin]
    elif cue == 'air':
        x = loop(cut(read(name), *CUTS.get(name, (0, 60, 1))[:3]))
    else:
        whole = read(name)
        start, length, speed, *end = CUTS.get(name, (None, None, 1))
        start = onset(whole) if start is None else start
        x = cut(whole, start, length or longest, speed)
        fade = end[0] if end else fade
    if name in SHAPES:
        at, change = zip(*SHAPES[name])
        x = x * 10 ** (np.interp(np.arange(len(x)) / RATE, at, change)[:, None] / 20)
    if cue not in STEREO:
        # 1 本にまとめると、左右で打ち消し合う分だけ小さくなるので、測る前にまとめる
        x = np.repeat(x.mean(1, keepdims=True), 2, 1)
    if cue != 'air':
        rise, fall = int(0.003 * RATE), min(len(x) // 2, int(fade * RATE))
        x = x.copy()
        x[:rise] *= np.linspace(0, 1, rise)[:, None]
        x[-fall:] *= np.linspace(1, 0, fall)[:, None] ** 1.6
    x *= 10 ** ((target - loudness(x, cue == 'air')) / 20)
    peak = np.abs(x).max()
    if peak > 0.9:
        x *= 0.9 / peak
    if cue not in STEREO:
        x = x[:, :1]
    # egg-hen → eggs/hen.mp3
    file = OUT / world / f"{cue.replace('egg-', 'eggs/')}.mp3"
    file.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([FFMPEG, '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', str(x.shape[1]), '-i', '-', '-c:a', 'libmp3lame', '-b:a', '96k' if cue in STEREO else '80k', str(file)], input=x.astype(np.float32).tobytes(), check=True)
    return f'{name:16} {len(x) / RATE:5.2f}s  loud {loudness(np.repeat(x, 2, 1) if x.shape[1] == 1 else x, cue == "air"):6.1f}  peak {20 * np.log10(np.abs(x).max()):6.1f}'


for world, _, part in (name.partition('/') for name in ONLY or [*WORLDS, 'sora']):
    # いつものサイトへの出入りだけは、sora の 2 つの音を使う
    for cue in ('enter', 'arrive') if world == 'sora' else [*([] if part == 'eggs' else CUES), *EGGS.get(world, {})]:
        if f'{world}-{cue}' not in UNUSED:
            print(make(world, cue))
