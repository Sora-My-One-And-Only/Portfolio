"""ゲームの世界のページの効果音（public/audio/worlds/<世界>/<役目>.mp3）を、元の音から切り出して、長さと大きさをそろえる。

元の音は AI Music の 输出成品/SE/主题页（ElevenLabs で作ったもの。<世界>-<役目>.mp3）。
どれを使い、どこを切るかは、波形と周波数の絵を見て決めた。大きさは、人の耳の感じ方に合わせた重みを付けて測り、役目ごとの目安にそろえる。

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
    'hover': (0.26, 0.14, -31), 'select': (0.55, 0.2, -23), 'open': (1.15, 0.3, -23), 'back': (0.95, 0.3, -24),
    'turn': (0.9, 0.3, -24), 'done': (1.6, 0.6, -23), 'special': (1.6, 0.5, -21), 'chapter': (2.4, 1.0, -27),
    'enter': (4.6, 1.2, -20), 'arrive': (3.4, 1.0, -19), 'air': (16, 0, -33),
}
# 彩蛋（押すと何か起きる物）の音。世界ごとに別のもので、eggs/<名前>.mp3 に書き出す。元の音は <世界>-egg-<名前>.mp3
EGGS = {
    'strand': {
        'egg-hand': (0.34, 0.2, -24), 'egg-gulp': (0.8, 0.3, -18), 'egg-flap': (0.14, 0.06, -28), 'egg-like': (0.16, 0.08, -25),
        'egg-holo': (1.0, 0.45, -27), 'egg-giggle': (1.35, 0.15, -23), 'egg-rock': (0.45, 0.22, -24),
    },
    # 旅人の合奏は、scripts/make-outer-band.py
    'outer': {
        'egg-puff': (0.6, 0.3, -23), 'egg-munch': (1.0, 0.14, -24), 'egg-crunch': (1.2, 0.12, -22), 'egg-shift': (0.86, 0.02, -23),
        'egg-nova': (5.2, 1.6, -18), 'egg-ignite': (0.35, 0.2, -27), 'egg-sizzle': (1.3, 0.7, -30),
    },
    'rescue': {
        'egg-hen': (1.0, 0.25, -22), 'egg-cluck': (0.5, 0.12, -27), 'egg-pick': (0.4, 0.14, -24), 'egg-gold': (1.8, 0.8, -22), 'egg-bell': (5.0, 2.4, -19),
        'egg-crowd': (1.6, 0.7, -21), 'egg-spin': (1.3, 0.08, -25), 'egg-flare': (1.2, 0.5, -21), 'egg-heh': (1.4, 0.2, -21), 'egg-key': (0.2, 0.09, -26),
        'egg-return': (1.2, 0.4, -24), 'egg-plop': (0.7, 0.3, -23), 'egg-wake': (4.1, 0.6, -21), 'egg-breach': (1.6, 0.7, -16), 'egg-gulp': (1.9, 0.25, -17),
    },
}
STEREO = {'enter', 'arrive', 'air'}
# 背景の音の、つなぎ目を重ねる長さと、前後に付ける余り（秒）。余りは lib/audio/world-sounds.ts の AIR_EDGE とそろえる
JOIN, EDGE = 1.2, 0.25

# 自動で決めた切り方では合わないもの：(始まり, 長さ, 速さ)。None は自動のまま。速さは、高さも一緒に変わる
CUTS = {
    'strand-hover': (0.2, 0.34, 0.8), 'cyber-hover': (0.36, 0.12, 1), 'outer-hover': (None, 0.36, 1), 'last-hover': (None, 0.5, 1),
    'pair-hover': (0.3, 0.26, 1), 'rescue-hover': (0.03, 0.14, 1), 'rebirth-hover': (0.0, 0.3, 1), 'kratos-hover': (0.02, 0.12, 1),
    'ring-hover': (0.02, 0.3, 0.6), 'rift-hover': (0.0, 0.26, 0.72), 'sky-hover': (0.0, 0.26, 0.9), 'portal-hover': (0.98, 0.2, 1),
    'cyber-select': (0.0, 0.34, 1), 'last-select': (0.44, 0.22, 1), 'outer-select': (0.46, 0.3, 1), 'pair-select': (0.2, 0.28, 1),
    'portal-select': (0.2, 0.24, 1), 'rescue-select': (0.62, 0.17, 1), 'strand-select': (0.31, 0.32, 1), 'rebirth-select': (0.27, 0.3, 1),
    'last-open': (0.78, 1.0, 1.25), 'pair-open': (0.38, 1.38, 1.6), 'pair-back': (0.62, 1.0, 1.4), 'well-open': (0.3, 1.2, 1),
    'rift-back': (0.36, 1.0, 1), 'last-back': (0.9, 0.5, 1), 'rescue-back': (0.5, 0.75, 1), 'ring-back': (1.0, 0.5, 1), 'sky-back': (0.98, 0.45, 1),
    'cyber-turn': (0.0, 0.75, 1.15), 'outer-turn': (0.28, 1.06, 1.15), 'pair-turn': (1.28, 0.4, 1), 'last-turn': (1.0, 0.76, 1),
    'kratos-turn': (0.7, 0.95, 1), 'portal-turn': (0.9, 0.85, 1), 'well-turn': (0.26, 0.62, 1), 'ring-turn': (0.34, 0.95, 1),
    'sky-turn': (0.45, 0.7, 1), 'rescue-turn': (0.5, 0.9, 1), 'outer-special': (0.14, 1.2, 1), 'sky-special': (0.2, 1.4, 1),
    'pair-chapter': (2.2, 1.6, 1), 'rescue-chapter': (0.0, 3.0, 1), 'last-chapter': (1.1, 2.0, 1), 'cyber-chapter': (0.24, 1.9, 1),
    'kratos-chapter': (0.2, 3.2, 1), 'sky-chapter': (0.4, 2.8, 1), 'strand-chapter': (0.4, 3.0, 1), 'rebirth-chapter': (0.8, 2.4, 1),
    'pair-arrive': (1.0, 2.6, 1), 'strand-enter': (0.75, 3.4, 1), 'rebirth-enter': (1.0, 3.4, 1), 'rescue-enter': (0.3, 4.4, 1), 'sora-enter': (1.0, 2.6, 1), 'sora-arrive': (0.36, 0.8, 1),
    'strand-egg-hand': (0.1, 0.34, 1), 'strand-egg-gulp': (1.48, 0.8, 1), 'strand-egg-flap': (0.0, 0.13, 1), 'strand-egg-like': (0.085, 0.15, 1),
    'strand-egg-holo': (0.0, 1.0, 1), 'strand-egg-giggle': (0.09, 1.3, 1), 'strand-egg-rock': (0.0, 0.45, 1),
    'outer-egg-puff': (0.0, 0.6, 1), 'outer-egg-munch': (0.36, 1.0, 1), 'outer-egg-crunch': (0.5, 1.2, 1), 'outer-egg-shift': (0.5, 0.86, 1),
    'outer-egg-nova': (0.55, 5.2, 1), 'outer-egg-ignite': (0.2, 0.35, 1), 'outer-egg-sizzle': (0.05, 1.3, 1),
    'rescue-egg-hen': (0.44, 0.75, 1), 'rescue-egg-cluck': (0.42, 0.36, 1), 'rescue-egg-pick': (0.12, 0.34, 1), 'rescue-egg-gold': (0.1, 1.8, 1), 'rescue-egg-bell': (0.0, 4.9, 1),
    'rescue-egg-crowd': (0.36, 1.6, 1), 'rescue-egg-spin': (0.19, 1.16, 1), 'rescue-egg-flare': (0.24, 1.2, 1), 'rescue-egg-heh': (0.28, 1.12, 0.9), 'rescue-egg-key': (0.06, 0.18, 1),
    'rescue-egg-return': (0.16, 1.16, 1), 'rescue-egg-plop': (0.12, 0.7, 1), 'rescue-egg-wake': (0.0, 3.3, 0.82), 'rescue-egg-breach': (0.0, 1.5, 1), 'rescue-egg-gulp': (0.13, 1.72, 1),
}
# 使わない音（lib/audio/world-sounds.ts の HUSHED）
UNUSED = {'strand-arrive'}
# 斧が回りながら戻ってくる音は、振る音を 3 つ重ね、最後に、つかむ音を合わせる：(音, 始まり, 長さ, 速さ, 大きさ, 鳴り始め)
MIXES = {
    'kratos-special': [('rebirth-turn', 0.0, 0.5, 1.9, 0.18, 0.0), ('rebirth-turn', 0.0, 0.5, 2.0, 0.3, 0.17), ('rebirth-turn', 0.0, 0.5, 2.1, 0.46, 0.33), ('kratos-special', 0.52, 0.5, 1, 1, 0.5)],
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
    if name in MIXES:
        x = np.zeros((int(1.4 * RATE), 2))
        for part, start, length, speed, level, at in MIXES[name]:
            piece = cut(read(part), start, length, speed)
            piece = piece / np.abs(piece).max() * level
            begin = int(at * RATE)
            x[begin:begin + len(piece)] += piece[:len(x) - begin]
    elif cue == 'air':
        x = loop(read(name))
    else:
        whole = read(name)
        start, length, speed = CUTS.get(name, (None, None, 1))
        start = onset(whole) if start is None else start
        x = cut(whole, start, length or longest, speed)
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
