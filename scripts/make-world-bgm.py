"""
ゲームの世界のページで流す曲を、継ぎ目のない繰り返しにそろえて、サイトに置く。
曲は ElevenLabs（Eleven Music v2.5）で、世界ごとに 1 曲ずつ作った。元の曲は AI Music の work/ElevenLabs/world-bgm。

使い方: python scripts/make-world-bgm.py [世界...]   （書かなければ全部。結果の図は node_modules/.cache/bgm/）

出だしと終わりを切り捨て、同じ響き・同じ拍がもう一度来る所どうしを探して、そこでつなぐ。拍の途中で戻ると、つまずいて聞こえるため。
前後には、繰り返しの続きを EDGE 秒ずつ足す（mp3 は、頭と終わりにわずかな無音が付く。継ぎ目は、この内側に置く）。
"""
import subprocess
import sys
from pathlib import Path

import numpy as np

from cue_sounds import WORLDS

FFMPEG = 'D:/Tools/ffmpeg/ffmpeg.exe'
MUSIC = Path('E:/AI Project/AI Music')
SOURCE, DONE = MUSIC / 'work/ElevenLabs/world-bgm', MUSIC / '输出成品/主题页BGM'
SITE = Path(__file__).resolve().parent.parent
RATE, HOP, WIN = 48000, 960, 4096
EDGE, BLEND, LOOK, SHORTEST = 0.25, 2.4, 8.0, 54.0
# どの世界へ入っても、同じくらいの大きさに聞こえるようにする（LUFS）
LOUD = -20.0


def read(path):
    raw = subprocess.run([FFMPEG, '-v', 'error', '-i', str(path), '-f', 'f32le', '-ac', '2', '-ar', str(RATE), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)


def loudness(x):
    """放送の決まり（BS.1770）の、聞こえの大きさ"""
    n = len(x)
    f = np.fft.rfftfreq(n, 1 / RATE)
    s = np.exp(-2j * np.pi * f / RATE)
    bend = lambda b, a: (b[0] + b[1] * s + b[2] * s * s) / (1 + a[0] * s + a[1] * s * s)
    k = bend((1.53512485958697, -2.69169618940638, 1.19839281085285), (-1.69065929318241, 0.73248077421585)) * bend((1, -2, 1), (-1.99004745483398, 0.99007225036621))
    y = np.fft.irfft(np.fft.rfft(x, axis=0) * k[:, None], n, axis=0)
    step = int(0.1 * RATE)
    power = np.add.reduceat((y ** 2).sum(1), np.arange(0, n - step, step)) / step
    blocks = np.convolve(power, np.ones(4) / 4, 'valid')
    level = lambda p: -0.691 + 10 * np.log10(np.maximum(p, 1e-12))
    loud = blocks[level(blocks) > -70]
    return level(loud[level(loud) > level(loud.mean()) - 10].mean()), level(blocks)


def heard(x):
    """20 ミリ秒ごとの、音の高さ（12 音）と、低い音から高い音までの大きさと、鳴り始めの強さ"""
    mono = np.pad(x.mean(1), (WIN // 2, WIN // 2))
    count = (len(mono) - WIN) // HOP
    frames = np.lib.stride_tricks.sliding_window_view(mono, WIN)[::HOP][:count]
    power = np.abs(np.fft.rfft(frames * np.hanning(WIN), axis=1))
    f = np.fft.rfftfreq(WIN, 1 / RATE)
    notes = np.zeros((count, 12))
    for i in np.flatnonzero((f > 65) & (f < 2100)):
        notes[:, int(round(12 * np.log2(f[i] / 440))) % 12] += power[:, i]
    notes /= np.linalg.norm(notes, axis=1, keepdims=True) + 1e-3
    edges = np.geomspace(40, 12000, 13)
    bands = np.stack([np.log1p(40 * power[:, (f >= a) & (f < b)].mean(1)) for a, b in zip(edges, edges[1:])], 1)
    onset = np.maximum(np.diff(bands, axis=0, prepend=bands[:1]), 0).sum(1)
    scale = lambda v: (v - v.mean(0)) / (v.std(0) + 1e-6)
    return np.concatenate([notes * 1.6, scale(bands) * 0.22, scale(onset)[:, None] * 0.35], 1)


def seam(x):
    """戻る先と、戻る所。前後 LOOK 秒ずつが、いちばんよく似ている組を選ぶ"""
    look = heard(x)
    n, span = len(look), int(LOOK * RATE / HOP)
    sec = RATE / HOP
    starts = np.arange(span // 2 + 5, int(34 * sec))
    ends = np.arange(int(56 * sec), n - span // 2 - int(1.5 * sec))
    square = (look ** 2).sum(1)
    width = starts[-1] - starts[0] + span + 1
    a0, b0 = starts[0] - span // 2, ends[0] - span // 2
    A, B = look[a0:a0 + width], look[b0:min(n, b0 + len(ends) + span)]
    far = square[a0:a0 + len(A), None] + square[b0:b0 + len(B)][None] - 2 * A @ B.T
    best = (np.inf, 0, 0)
    for d in range(-len(A) + span, len(B) - span):
        line = np.concatenate([[0], np.cumsum(np.diagonal(far, d))])
        run = (line[span:] - line[:-span]) / span
        i = np.arange(len(run)) + max(0, -d)
        s, e = i + a0 + span // 2, i + d + b0 + span // 2
        ok = (e - s) / sec >= SHORTEST
        if ok.any():
            # 同じくらい似ていれば、長く使える組にする
            cost = np.where(ok, run - 0.004 * (e - s) / sec, np.inf)
            j = int(np.argmin(cost))
            if cost[j] < best[0]:
                best = (cost[j], int(s[j]), int(e[j]), float(run[j]))
    _, s, e, near = best
    # 波の形まで重なるように、細かく合わせる
    s, e, half = s * HOP, e * HOP, int(0.9 * RATE)
    mono, reach = x.mean(1), int(0.03 * RATE)
    piece = mono[s - half:s + half]
    area = mono[e - half - reach:e + half + reach]
    size = len(area) + len(piece)
    match = np.fft.irfft(np.fft.rfft(area, size) * np.conj(np.fft.rfft(piece, size)), size)[:2 * reach + 1]
    e += int(np.argmax(match)) - reach
    return s, e, near, float(match.max() / (np.linalg.norm(piece) * np.linalg.norm(area) + 1e-9))


def bars(x, tempo, head):
    """絵がいつも拍に乗っている世界の曲：小節の頭から始め、前後がいちばんよく似ている、別の小節の頭で戻る。
    少しでも長さが違うと、繰り返すたびに絵とずれていくので、seam のように、波に合わせて戻る所を動かすことはしない"""
    look, bar, half = heard(x), 240 / tempo * RATE, int(LOOK / 2 * RATE / HOP)
    heads = [h for h in head * RATE + bar * np.arange(len(x) // bar) if half < h / HOP < len(look) - half - 1.5 * RATE / HOP]
    best = (np.inf,)
    for s in heads:
        for e in heads:
            if e - s >= SHORTEST * RATE:
                i, j = round(s / HOP), round(e / HOP)
                near = float(((look[i - half:i + half] - look[j - half:j + half]) ** 2).sum(1).mean())
                best = min(best, (near - 0.004 * (e - s) / RATE, round(s), round(s) + round(e - s), near))
    _, s, e, near = best
    a, b = (x[at - int(0.9 * RATE):at + int(0.9 * RATE)].mean(1) for at in (s, e))
    return s, e, near, float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b) + 1e-9))


def make(world):
    track = getattr(WORLDS.get(world), 'TRACK', world)
    x = read(SOURCE / f'{track}.mp3')
    beat = getattr(WORLDS.get(world), 'BARS', None)
    s, e, near, wave = bars(x, *beat) if beat else seam(x)
    n = int(BLEND * RATE)
    loop = x[s:e].copy()
    t = np.linspace(0, 1, n)[:, None]
    # 波まで重なる所は足し算のまま、重ならない所は、真ん中で痩せないように混ぜる
    power = 0.5 + 0.5 * np.clip(wave, 0, 1)
    loop[-n:] = loop[-n:] * (1 - t) ** power + x[s - n:s] * t ** power
    whole, blocks = loudness(np.concatenate([loop, loop[:RATE]]))
    # 読みながら聴いてもらって、前に出すぎると言われた曲は、少し下げる（cue_sounds/ の SONG）
    loop *= 10 ** ((LOUD + getattr(WORLDS.get(world), 'SONG', 0) - whole) / 20)
    peak = np.abs(loop).max()
    # 飛び出した所だけを、なめらかに抑える
    if peak > 0.8:
        loop = np.where(np.abs(loop) > 0.6, np.sign(loop) * (0.6 + 0.25 * np.tanh((np.abs(loop) - 0.6) / 0.25)), loop)
    edge = int(EDGE * RATE)
    out = np.concatenate([loop[-edge:], loop, loop[:edge]])
    raw = out.astype(np.float32).tobytes()
    DONE.mkdir(parents=True, exist_ok=True)
    target = SITE / 'public/audio/worlds' / world / 'bgm.mp3'
    head = [FFMPEG, '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(RATE), '-i', '-']
    subprocess.run([*head, '-c:a', 'pcm_s24le', str(DONE / f'{world}.wav')], input=raw, check=True)
    subprocess.run([*head, '-c:a', 'libmp3lame', '-q:a', '5', '-map_metadata', '-1', str(target)], input=raw, check=True)
    jump = np.abs(loop[0] - loop[-1]).max()
    usual = np.percentile(np.abs(np.diff(loop, axis=0)), 99.9)
    spread = np.percentile(blocks, 95) - np.percentile(blocks, 10)
    print(f'{world:8s} {s / RATE:5.1f}-{e / RATE:5.1f}s = {len(loop) / RATE:5.1f}s  differ {near:.2f} wave {wave:.2f}  was {whole:6.1f} LUFS spread {spread:4.1f} peak {peak:.2f} jump {jump:.4f}/{usual:.4f}  {target.stat().st_size // 1024} KB')


if __name__ == '__main__':
    for name in sys.argv[1:] or sorted(p.stem for p in SOURCE.glob('*.mp3')):
        make(name)
