"""女の子の短い言葉（public/audio/omote/girl-voice-*.mp3）を、元の録音から仕上げる。

元の録音は AI Music の 输出成品/SE/小女孩台词/Sumomo/怖い版（ElevenLabs の Sumomo、Eleven v4）。ささやき・息・言いよどみ・急に変わる気分で、
ふつうに話しているように聞こえないものを選んである。どれを使い、どう仕上げるかは、すべて GPT に聴き比べてもらって決めた。
声の高さと質は変えない。後ろに、低い声を、気づくか気づかないかの大きさで重ねるだけにする（逆回しの息は、言いかけて噛んだように聞こえたので、やめた）。

使い方: python scripts/make-girl-voice.py <元の録音のフォルダ> <ffmpeg の場所>
"""
import subprocess
import sys
from pathlib import Path

import numpy as np

SOURCE, FFMPEG = Path(sys.argv[1]), sys.argv[2]
OUT = Path(sys.argv[3]) if len(sys.argv) > 3 else Path(__file__).parent.parent / 'public/audio/omote'
RATE = 44100
# どの言葉も、同じ大きさに聞こえるようにそろえる（声のある所の大きさ）
LOUDNESS, PEAK = 0.085, 0.92

# head・tail：前後を切る長さ（秒）／speed：速さ（高さは変えない）／low：重ねる低い声（半音・遅れ ms・大きさ dB・何秒目から）
# gain：聞こえる大きさの直し（dB。ささやきと声とでは、数の上でそろえても、同じ大きさに聞こえない）／ease：出だしを抑える（何秒まで・dB）／wait：頭に置く静けさ（秒）／space：響き（長さ 秒・割合）
LINES = {
    'ready-zh': dict(tail=.25, low=(-3, 65, -24, 4.0), space=(1.6, .12)),
    'behind-zh': dict(head=.04, tail=.08, speed=.96, low=(-4, 38, -21, 0), gain=-1.0, space=(1.3, .09)),
    'look-zh': dict(tail=.15, speed=.93, low=(-3, 50, -23, .82), space=(1.3, .10)),
    'stay-zh': dict(head=.06, tail=.18, space=(1.6, .11)),
    'out-zh': dict(tail=.31, speed=.98, low=(-3, 45, -31, 2.55), gain=-.9, space=(1.6, .08)),
    'hear-zh': dict(head=.06, tail=.15, speed=.97, gain=-.8, space=(1.4, .08)),
    'write-zh': dict(tail=.26, speed=.96, gain=-1.0, space=(1.9, .10)),
    'thanks-zh': dict(head=.03, tail=.16, speed=.96, gain=-3.3, space=(2.0, .14)),
    'found-zh': dict(low=(-3, 28, -23, 3.12), gain=1.0, space=(1.0, .06)),
    'ready-ja': dict(tail=.23, low=(-3, 70, -24, 3.2), space=(1.8, .13)),
    'behind-ja': dict(tail=.21, speed=.96, low=(-3, 65, -24, 0), gain=-2.9, space=(1.4, .12)),
    'look-ja': dict(tail=.16, speed=.95, low=(-3, 55, -24, 1.5), gain=-.8, space=(1.4, .11)),
    'stay-ja': dict(tail=.22, speed=.98, gain=1.9, space=(1.5, .11)),
    'out-ja': dict(tail=.20, speed=.98, low=(-3, 65, -24, 2.1), gain=.7, space=(1.7, .12)),
    'hear-ja': dict(tail=.22, speed=.97, low=(-3, 60, -25, 2.1), space=(1.7, .13)),
    'write-ja': dict(tail=.20, speed=.96, low=(-3, 60, -25, 2.7), gain=-.7, space=(1.5, .11)),
    'thanks-ja': dict(tail=.22, speed=.98, gain=2.4, space=(1.6, .12)),
    'found-ja': dict(tail=.21, speed=.98, low=(-3, 75, -26, 3.4), gain=2.4, ease=(.6, -4.5), wait=.06, space=(1.3, .10)),
    'ready-en': dict(tail=.25, speed=.97, low=(-3, 65, -24, 3.1), gain=3.2, ease=(.5, -5.5), space=(1.6, .12)),
    'behind-en': dict(tail=.21, speed=.96, low=(-3, 65, -24, 0), gain=-1.1, space=(1.4, .12)),
    'look-en': dict(tail=.16, speed=.93, low=(-3, 55, -23, 1.38), gain=3.2, space=(1.4, .11)),
    'stay-en': dict(tail=.21, speed=.98, space=(1.2, .10)),
    'out-en': dict(tail=.20, speed=.98, low=(-3, 65, -24, 2.35), space=(1.7, .12)),
    'hear-en': dict(tail=.21, speed=.95, low=(-3, 80, -25, 0), gain=-1.5, space=(1.5, .12)),
    'write-en': dict(tail=.20, speed=.912, low=(-2, 60, -23, 2.6), space=(1.5, .11)),
    'thanks-en': dict(tail=.32, gain=1.9, space=(1.7, .12)),
    'found-en': dict(tail=.26, speed=.98, low=(-3, 75, -26, 3.24), gain=1.4, space=(1.3, .10)),
}


def load(path, *filters):
    command = [FFMPEG, '-v', 'error', '-i', str(path), *(['-af', ','.join(filters)] if filters else []), '-ac', '1', '-ar', str(RATE), '-f', 'f32le', '-']
    return np.frombuffer(subprocess.run(command, check=True, capture_output=True).stdout, dtype=np.float32).astype(np.float64)


def decibels(value):
    return 10 ** (value / 20)


def add(base, sound, at):
    start = round(at * RATE)
    if start + len(sound) > len(base):
        base = np.pad(base, (0, start + len(sound) - len(base)))
    base[start:start + len(sound)] += sound
    return base


def room(sound, seconds, wet):
    """小さな部屋の響き。毎回同じになるよう、乱数の種を決めておく"""
    random = np.random.default_rng(7)
    tail = random.standard_normal(round(seconds * RATE)) * 10 ** (-3 * np.arange(round(seconds * RATE)) / (seconds * RATE))
    # 低くこもった音と、耳につく高い音は響かせない。
    spectrum = np.fft.rfft(tail)
    hertz = np.fft.rfftfreq(len(tail), 1 / RATE)
    spectrum *= (hertz / 220) ** 2 / (1 + (hertz / 220) ** 2) / (1 + (hertz / 6000) ** 4) ** 0.5
    tail = np.fft.irfft(spectrum, len(tail))
    size = len(sound) + len(tail)
    echo = np.fft.irfft(np.fft.rfft(sound, size) * np.fft.rfft(tail, size), size)
    # 声のある所どうしの大きさを比べて、割合を決める。
    echo *= wet * loudness(sound) / max(1e-9, loudness(echo))
    return add(np.pad(sound, (0, len(tail))), echo, 0.028)


def loudness(sound):
    """黙っている間を除いた、声の大きさ"""
    step = RATE // 50
    parts = np.array([np.sqrt(np.mean(sound[i:i + step] ** 2)) for i in range(0, len(sound) - step, step)])
    return np.sqrt(np.mean(parts[parts > parts.max() * 0.1] ** 2))


def make(name, head=0.0, tail=0.0, speed=1.0, low=None, gain=0.0, ease=None, wait=0.0, space=None):
    source = SOURCE / f'{name}.mp3'
    length = len(load(source)) / RATE
    cut = f'atrim={head}:{length - tail},asetpts=PTS-STARTPTS'
    voice = load(source, cut, f'atempo={speed}')
    ramp = round(0.005 * RATE)
    voice[:ramp] *= np.linspace(0, 1, ramp)
    voice[-ramp * 5:] *= np.linspace(1, 0, ramp * 5)
    if ease:
        until, level = ease
        voice *= np.interp(np.arange(len(voice)) / RATE, [until - 0.1, until], [decibels(level), 1])
    voice = np.concatenate([np.zeros(int(wait * RATE)), voice])
    whole = voice.copy()
    if low:
        steps, late, level, since = low
        ratio = 2 ** (steps / 12)
        under = load(source, cut, f'asetrate={RATE * ratio:.0f}', f'aresample={RATE}', f'atempo={speed / ratio:.5f}', 'highpass=120', 'lowpass=3800')
        under[:round((since - head) / speed * RATE) if since else 0] = 0
        whole = add(whole, under * decibels(level), late / 1000)
    if space:
        whole = room(whole, *space)
    whole *= min(LOUDNESS * decibels(gain) / loudness(voice), PEAK / np.abs(whole).max())
    # 響きの消えぎわの、聞こえない所は切る。
    end = np.flatnonzero(np.abs(whole) > 0.0015)[-1] + 1
    whole = whole[:end]
    whole[-ramp * 6:] *= np.linspace(1, 0, ramp * 6)
    subprocess.run([FFMPEG, '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '96k', str(OUT / f'girl-voice-{name}.mp3')],
                   input=whole.astype(np.float32).tobytes(), check=True)
    print(f'{name}: {len(whole) / RATE:.2f}s')


for line, how in LINES.items():
    make(line, **how)
