"""
ARCANE CHRONICLE の世界のページの音を組み立てて、サイトに置く。
元の録音は ElevenLabs（Text to Sound v3）で作った、ペン・筆・紙・水・小さな鈴（AI Music の 输出成品/SE/主题页/arcane/）。
声は、ゲームの中で実際に唱えている、ルミアの詠唱（同じ所の 语音/ に、1 節ずつ写してある）。高さも速さも変えない。

ほかの世界は、1 つの録音を切って使う（make-world-sounds.py）。ここは、画面と同じで、同じ道具を何度も使い、重ねて 1 つの音にするので、別に分けた。
鈴とガラスの音の高さは、曲（ニ長調）の和音にそろえる。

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

# 鈴の録音は 2711 Hz、ガラスの和音は ド・ミ・ソ。速さで高さを変えて、レ・ファ♯・ラにする
BELL = {'D': 2349.3 / 2711, 'F#': 2960.0 / 2711, 'A': 3520.0 / 2711, 'low A': 1760.0 / 2711}
GLASS = 1174.7 / 1052

# 声の置き場所。声は、前と後ろの間を切り落として、丸ごと使う（切り始めは、そこからさらに切る長さ。長さと速さは見ない）
VOICE = '语音'

# 大きさは、ほかの世界と同じ目安（make-world-sounds.py の CUES）を超えないようにする。曲が静かなので、それより小さいものもある。enter だけは、声が聞き取れるように、1.5 dB 上げてある
# 押したときに返す音は、押してから 0.1 秒ほどで、主な音が来るようにする（遅れると、鈍く感じる）
# 水を流す・吸いこむ音に聞こえるものは使わない。そう聞こえやすいのは、なめらかで長い、さーっという音（太い筆・早回しにしたペン）と、だんだん強くなる音。紙・木・爪のような、粒の立った短い音で作る
# 音: (全体の長さ, 終わりの消え方, 聞こえの大きさ, [重ねる録音...])
# 重ねる録音: (名前, 切り始め, 長さ, 速さ, 大きさ（dB）, 鳴り始め, {low: これより低い音を切る, high: これより高い音を切る, rise: 出だしの、ふくらむ長さ, fall: 消える長さ, pan, room: (響きの長さ, 声と比べた大きさ)})
SOUNDS = {
    # 紙の角が、ごく軽く、ぱちっと鳴る（何度も鳴るので、いちばん短く、小さくする）
    'hover': (0.1, 0.03, -37, [('riffle', 0.655, 0.07, 1.2, 0, 0, {'low': 300, 'high': 5000, 'rise': 0.004, 'fall': 0.03})]),
    # 厚紙の札を、爪で軽くはじく
    'select': (0.3, 0.05, -28, [('flick', 0.375, 0.095, 1.2, 0, 0, {'low': 300, 'high': 8000, 'rise': 0.004, 'fall': 0.05})]),
    # 魔導書の留め金が、ぱちっと外れる（絵は、太い筆のひと払いで、前のページを払いのける。arcane-sweep.ts）
    'open': (0.5, 0.05, -31, [('riffle', 0.692, 0.258, 1.25, 0, 0, {'low': 200, 'high': 9000, 'rise': 0.004, 'fall': 0.1})]),
    # 紙を閉じて、戻す。低い鈴を、ごく短く添える（GPT が作った 10 通りを伏せて聴き比べて、いちばん濁りがなかったもの）
    'back': (0.23, 0.035, -31, [('flap-2', 0.132, 0.083, 0.86, 0, 0, {'low': 300, 'high': 4700, 'rise': 0.002, 'fall': 0.062}), ('bell', 0.039, 0.12, BELL['low A'], -12, 0.019, {'low': 760, 'high': 7700, 'rise': 0.002, 'fall': 0.146})]),
    # 厚紙の円盤の歯が、ぱちぱちと当たって、止まる（続けて回すので、小さくして、高い所を丸める。そのままだと、音楽より前に出て、硬く聞こえた）
    'turn': (0.4, 0.05, -35, [
        ('flick', 0.375, 0.075, 1.35, -5, 0, {'low': 300, 'high': 5500, 'rise': 0.004, 'fall': 0.03}),
        ('flick', 0.375, 0.075, 1.25, -3, 0.075, {'low': 300, 'high': 5500, 'rise': 0.004, 'fall': 0.03}),
        ('flick', 0.375, 0.095, 1.0, 0, 0.155, {'low': 300, 'high': 5500, 'rise': 0.004, 'fall': 0.05})]),
    # 封蝋を、ぽんと押す。小さな鈴が 1 つ
    'done': (1.3, 0.6, -30, [('paw', 0.13, 0.15, 1.2, 0, 0, {'low': 150, 'high': 5000, 'fall': 0.06}), ('bell', 0.0, 1.2, BELL['D'], -10, 0.05, {'low': 900})]),
    # 手紙がめくれて、飛んでいく。小さな鈴が、いくつか追いかける
    'special': (1.8, 0.9, -31, [('riffle', 0.692, 0.258, 1, 0, 0, {'low': 250, 'high': 9000, 'rise': 0.004, 'fall': 0.1}), ('bells', 0.1, 1.5, 1760.0 / 1986, -9, 0.24, {'low': 900})]),
    # 紙の角が 2 度ふるえて、ページが落ち着く。低い鈴が 1 つ（いちばんよく鳴る音。GPT が 11 通り作って聴き比べて、これに決めた。下の fold と draw も同じ）
    'chapter': (1.2, 0.42, -31, [
        ('riffle-4', 0.653, 0.267, 0.98, 0, 0, {'low': 345, 'high': 4000, 'rise': 0.003, 'fall': 0.067}),
        ('page', 0.451, 0.119, 1.02, -8, 0.122, {'low': 440, 'high': 3700, 'rise': 0.003, 'fall': 0.031}),
        ('bell', 0, 0.87, BELL['low A'], -13, 0.199, {'low': 820, 'high': 5000, 'rise': 0.003, 'fall': 0.36})]),
    # 一節ごとに（lib/passage/arcane.ts の VERSES）、ペン先が動き出すとすぐ、声が唱える（碧水よ・逆巻け・地より穿て）。筆が 1 周し、鈴が 1 つずつ高くなる。
    # ペンの音は付けない（さらさらと続く音は、声の下で、水が流れているように聞こえた）。代わりに、書いている間、短く切った小さな鈴を、ぽつぽつと置く
    'enter': (4.6, 1.3, -24.5, [
        *((f'{VOICE}/{line}', 0, 0, 1, level, at, {'low': 110, 'room': (1.6, -12)}) for line, level, at in (('geyser_fang_key_01', -1.5, 0.22), ('tidal_wall_key_02', -1.2, 1.03), ('geyser_fang_key_03', -0.7, 1.8))),
        ('bell', 0, 0.136, BELL['low A'], -13, 0.095, {'low': 430, 'high': 3500, 'rise': 0.002, 'fall': 0.155, 'pan': -0.3}),
        ('bell', 0, 0.094, BELL['low A'], -12, 0.695, {'low': 430, 'high': 3500, 'rise': 0.002, 'fall': 0.107, 'pan': -0.3}),
        ('bell', 0, 0.126, BELL['D'], -11.5, 1.485, {'low': 430, 'high': 3500, 'rise': 0.002, 'fall': 0.107, 'pan': 0.3}),
        ('bell', 0, 0.108, BELL['D'], -13.5, 2.115, {'low': 430, 'high': 3500, 'rise': 0.002, 'fall': 0.092}),
        ('bell', 0, 0.142, BELL['F#'], -10.5, 2.305, {'low': 430, 'high': 3500, 'rise': 0.002, 'fall': 0.096}),
        ('bell', 0, 1.39, BELL['low A'], -12, 2.54, {'low': 480, 'high': 4800, 'rise': 0.007, 'fall': 1.05}),
        ('bell', 0.0, 1.4, BELL['D'], -13, 0.94, {'low': 900, 'pan': -0.35}), ('bell', 0.0, 1.4, BELL['F#'], -12, 1.74, {'low': 900, 'pan': 0.35}), ('bell', 0.0, 1.4, BELL['A'], -10, 2.54, {'low': 900})]),
    # 本の 1 ページめが、ぱっと開く。うしろで、放たれた呪文の、ガラスの響きが消えていく（絵が見え始めるのは、開き始めてから 0.25 秒ほどなので、はじめを 0.15 秒空ける）
    'arrive': (3.3, 1.1, -30, [
        ('page', 0.455, 0.445, 1, 0, 0.15, {'low': 150, 'high': 7000, 'rise': 0.004, 'fall': 0.2}),
        ('glass-hold', 0.9, 2.3, GLASS, -4, 0.15, {'low': 400, 'high': 5200, 'rise': 0.1, 'fall': 1.7}), ('bell', 0.0, 1.4, BELL['low A'], -10, 0.17, {'low': 500, 'high': 6000}),
        ('bells', 0.1, 1.5, 1760.0 / 1986, -4, 0.95, {'low': 900, 'pan': 0.3}), ('bell', 0.0, 1.4, BELL['D'], -6, 1.75, {'low': 900, 'pan': -0.25})]),
    # しんとした部屋の空気。大きくすると、遠くの水の流れに聞こえるので、ほかの世界より 5 dB 小さくして、曲を切ったときに、かすかに分かるだけにする（蝋燭のはぜる音や遠くの鈴は、押した音や通知とまちがえられ、鉛筆の音は、吸いこむ音に聞こえた）
    'air': (0, 0, -38, [('study', 0, 18, 1, 0, 0, {'low': 80})]),
    # ここから下は、彩蛋の音
    # 絵の具が、ぽんとはじけて、鈴が 2 つ鳴る。しぶきの音は付けない
    'eggs/cast': (1.4, 0.7, -22, [('paw', 0.13, 0.18, 0.95, 0, 0, {'low': 140, 'high': 5000, 'fall': 0.08}), ('bell', 0.0, 1.1, BELL['D'], -12, 0.1, {'low': 900, 'fall': 0.5}), ('bell', 0.0, 1.0, BELL['A'], -15, 0.22, {'low': 900, 'fall': 0.5})]),
    # 耳が、ぴょこ、ぴょこと 2 つ出る。小さな鈴が 2 つ、上がっていく
    'eggs/pop': (0.25, 0.026, -25, [
        ('bell', 0.039, 0.061, BELL['D'], -2, 0, {'low': 760, 'high': 7700, 'rise': 0.002, 'fall': 0.046}),
        ('bell', 0.039, 0.157, BELL['A'], 0, 0.077, {'low': 760, 'high': 7700, 'rise': 0.002, 'fall': 0.089})]),
    'eggs/pat': (0.18, 0.1, -30, [('paw', 0.13, 0.18, 1.155, 0, 0, {'low': 70, 'high': 2600, 'rise': 0.006}), ('stroke-light', 0.45, 0.16, 1.4, -15, 0.0, {'low': 1200, 'rise': 0.02, 'fall': 0.06})]),
    # 絵の具の中へ、ぽふっと飛びこむ。しぶきの音は付けず、低い鈴を 1 つ添える
    'eggs/splash': (0.8, 0.3, -21.5, [('paw', 0.13, 0.18, 0.9, 0, 0, {'low': 140, 'high': 4500, 'fall': 0.08}), ('bell', 0.0, 0.7, BELL['low A'], -12, 0.04, {'low': 600, 'fall': 0.4})]),
    # 3 度折る
    'eggs/fold': (0.995, 0.032, -27, [
        ('fold', 1.036, 0.195, 0.96, 0, 0, {'low': 535, 'high': 5500, 'rise': 0.003, 'fall': 0.061}),
        ('seal', 0.402, 0.212, 0.985, -5, 0, {'low': 510, 'high': 5750, 'rise': 0.003, 'fall': 0.061}),
        ('fold', 1.044, 0.182, 1.17, -1, 0.4, {'low': 545, 'high': 5540, 'rise': 0.003, 'fall': 0.052}),
        ('seal', 0.397, 0.209, 1.125, -6, 0.4, {'low': 515, 'high': 6200, 'rise': 0.003, 'fall': 0.066}),
        ('fold', 1.035, 0.205, 1.025, -1, 0.74, {'low': 485, 'high': 5300, 'rise': 0.003, 'fall': 0.063}),
        ('flap-2', 0.138, 0.19, 0.91, -4, 0.74, {'low': 465, 'high': 4500, 'rise': 0.003, 'fall': 0.064})]),
    'eggs/flap': (0.27, 0.05, -28, [('flick', 0.345, 0.155, 1.15, 0, 0, {'low': 250, 'high': 7000, 'rise': 0.004, 'fall': 0.08})]),
    'eggs/ting': (1.3, 0.7, -29, [('bell', 0.0, 1.4, BELL['D'], 0, 0, {'low': 900})]),
    # 走り出す。紙をはじいて、小さな鈴が 2 つ（このあと、走るのに合わせて pat が鳴る）
    'eggs/draw': (0.34, 0.036, -27, [
        ('flick-4', 0.38, 0.044, 0.97, -4, 0, {'low': 680, 'high': 6300, 'rise': 0.002, 'fall': 0.016}),
        ('bells', 0.148, 0.074, 1.18, -6, 0.001, {'low': 1450, 'high': 7350, 'rise': 0.002, 'fall': 0.043}),
        ('seal', 0.736, 0.083, 1.32, -7, 0.095, {'low': 790, 'high': 4700, 'rise': 0.002, 'fall': 0.044}),
        ('bells', 0.255, 0.124, 0.91, -2, 0.096, {'low': 1350, 'high': 7800, 'rise': 0.002, 'fall': 0.105})]),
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
