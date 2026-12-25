"""
Outer Wilds の世界の彩蛋：別々の星に座っている旅人たちの合奏。
楽器ごとに 1 音ずつ録った音（ElevenLabs）を、自分で書いた短い曲のとおりに並べ、1 人分ずつ、繰り返しの曲にして書き出す。
どの楽器も、頭も長さもそろえてあるので、途中から 1 人ずつ加わっても、ぴったり合う（鳴らす側は src/lib/audio/world-band.ts）。

使い方: python scripts/make-outer-band.py   （確かめるための図は node_modules/.cache/band/）
元の音は AI Music の work/ElevenLabs/outer-band。
"""
import importlib.util
import subprocess
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location('bgm', HERE / 'make-world-bgm.py')
bgm = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bgm)
RATE, EDGE = bgm.RATE, bgm.EDGE
NOTES, SITE = bgm.MUSIC / 'work/ElevenLabs/outer-band', HERE.parent / 'public/audio/worlds/outer/band'
RANDOM = np.random.default_rng(22)

# 8 分の 6 拍子、1 分に 56（付点 4 分音符）。8 小節で、およそ 17 秒
EIGHTH = 60 / 56 / 3
BARS = 8
LOOP = round(EIGHTH * 6 * BARS * RATE)

# 録った音の、出だしの時刻（秒）・高さ（MIDI の番号）・使える長さ（秒）
TAKES = {
    # 口笛は、吹き始めに音がゆっくり上がっていくので、落ち着いた所から使う
    'whistle': (0.72, 92 - 0.09, 1.85), 'flute': (0.13, 81 - 0.15, 2.60), 'harmonica': (0.12, 67 + 0.15, 2.55), 'banjo': (0.0, 55 - 0.25, 1.9),
    'piano': (0.0, 60 - 0.06, 1.25), 'drum': (0.0, 60, 0.9), 'bongo': (0.0, 60, 0.9),
}
# 1 人分の譜面。1 行が 1 小節で、「音:8 分音符いくつ分」。+ は重ねる音、- は休み。小文字の v は弱く
SCORE = {
    # 口笛：歌の節
    'whistle': ['D6:3 B5:2 D6:1', 'E6:4 D6:1 B5:1', 'C6:3 E6:2 D6:1', 'A5:5 -:1', 'B5:3 D6:2 G6:1', 'F#6:3 D6:3', 'E6:2 D6:1 C6:2 B5:1', 'A5:4 A5:1 B5:1'],
    # フルート：口笛が伸ばしている間に答える
    'flute': ['G5:6', '-:2 G5:1 A5:1 B5:2', 'G5:3 E5:3', '-:1 F#5:1 G5:1 A5:3', 'G5:3 D5:3', '-:2 D5:1 F#5:1 B5:2', 'G5:6', 'F#5:3 A5:3'],
    # ハーモニカ：息をするような、2 つか 3 つの重なり
    'harmonica': ['D4+G4:5 -:1', 'E4+G4:3 E4+B4:2 -:1', 'E4+G4:5 -:1', 'D4+F#4:3 D4+A4:2 -:1', 'D4+G4:5 -:1', 'D4+F#4:3 D4+B4:2 -:1', 'E4+G4:3 E4+C5:2 -:1', 'D4+F#4+A4:5 -:1'],
    # バンジョー：指で転がす分散和音
    'banjo': ['G3 vD4 vB3 G4 vD4 vB3', 'E3 vB3 vG3 E4 vB3 vG3', 'G3 vC4 vE4 G4 vE4 vC4', 'D3 vA3 vF#3 D4 vA3 vF#3', 'G3 vD4 vB3 G4 vD4 vB3', 'F#3 vD4 vB3 F#4 vD4 vB3', 'G3 vE4 vC4 G4 vE4 vC4', 'D3 vA3 vD4 F#4 vD4 vA3'],
    # 太鼓：低い音（D）と、高い音（b）
    'drums': ['D vb b vD vb b', 'D vb b vD b vb', 'D vb b vD vb b', 'D vb b D b b', 'D vb b vD vb b', 'D vb b vD b vb', 'D vb b vD vb b', 'D b b D b D'],
    # ピアノ：さまよう月で見つかる、最後の 1 人
    'piano': ['G3:1 D4:2 B4:3', 'E3:1 B3:2 G4:3', 'C4:1 G4:2 E4:3', 'D4:1 A4:2 F#4:3', 'G3:1 D4:2 B4:3', 'F#3:1 D4:2 B4:3', 'C4:1 G4:2 E4:1 G4:1 C5:1', 'D4:1 A4:2 D5:1 C5:1 A4:1'],
}
# 1 人だけで鳴っても、全員で鳴っても、ちょうどよい大きさ（LUFS）
LOUD = {'whistle': -24.5, 'flute': -26.5, 'harmonica': -28, 'banjo': -24, 'drums': -26, 'piano': -26}
STEPS = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


def pitch(name):
    return STEPS[name[0]] + ('#' in name) + 12 * (int(name[-1]) + 1)


def take(name):
    start, key, long = TAKES[name]
    x = bgm.read(NOTES / f'{name}.mp3').mean(1)[int(start * RATE):int((start + long) * RATE)]
    # 高さを変えて読むときに濁らないよう、4 倍に細かくしておく
    n = len(x)
    wide = np.fft.irfft(np.pad(np.fft.rfft(x), (0, 2 * n - n // 2)), 4 * n) * 4
    return wide / np.abs(wide).max(), key


def voice(sound, key, target, length, slide=0.0, rise=0.004, fall=0.05):
    """1 つの音。slide は、出だしで下から寄っていく幅（半音）"""
    n = int(length * RATE)
    t = np.arange(n) / RATE
    rate = 2 ** ((target - key - slide * np.exp(-t / 0.035)) / 12)
    at = np.cumsum(rate) * 4
    out = np.interp(at, np.arange(len(sound)), sound, right=0)
    out *= np.minimum(1, t / rise) * np.minimum(1, (length - t) / fall)
    # 録った長さより長い音は、音がなくなる手前で、静かに消す
    end = len(sound) - at
    return out * np.clip(end / (0.12 * RATE * 4), 0, 1)


def play(name):
    out = np.zeros(LOOP)

    def put(sound, at):
        """終わりからはみ出した余韻は、頭へ回す"""
        i = (int(at * RATE) + np.arange(len(sound))) % LOOP
        np.add.at(out, i, sound)

    if name == 'drums':
        low, high = take('drum'), take('bongo')
    else:
        low = take(name)
    long = name in ('whistle', 'flute', 'harmonica')
    for bar, line in enumerate(SCORE[name]):
        beat = bar * 6
        for word in line.split():
            soft = word.startswith('v')
            what, _, count = word.lstrip('v').partition(':')
            length = int(count or 1) * EIGHTH
            force = (0.62 if soft else 1) * RANDOM.uniform(0.92, 1.05) * (1.06 if beat % 6 == 0 else 1)
            at = beat * EIGHTH + RANDOM.uniform(-0.009, 0.009) + 0.012
            beat += int(count or 1)
            if what == '-':
                continue
            if name == 'drums':
                sound, key = low if what == 'D' else high
                put(voice(sound, key, key + (0 if what == 'D' else -1.4 if soft else 0.6), 0.85, fall=0.2) * force * (1 if what == 'D' else 0.42), at)
                continue
            for k, one in enumerate(what.split('+')):
                target = pitch(one)
                if name == 'whistle':
                    sound = voice(*low, target, length + 0.05, slide=0.7, rise=0.045, fall=0.09)
                elif name == 'flute':
                    sound = voice(*low, target, length + 0.04, slide=0.25, rise=0.06, fall=0.12)
                elif name == 'harmonica':
                    sound = voice(*low, target, length, slide=0.4, rise=0.10, fall=0.22) * (0.85 if k else 1)
                    # 手で包んで揺らす
                    sound *= 1 - 0.16 * (0.5 - 0.5 * np.cos(np.arange(len(sound)) / RATE * 2 * np.pi * 4.6))
                elif name == 'piano':
                    sound = voice(*low, target, min(1.9, length + 1.0), rise=0.002, fall=0.5)
                else:
                    sound = voice(*low, target, 1.6, slide=-0.12, rise=0.001, fall=0.4)
                put(sound * force, at + 0.014 * k)
    if not long:
        out = np.fft.irfft(np.fft.rfft(out) * (np.fft.rfftfreq(LOOP, 1 / RATE) > 45), LOOP)
    # たき火のまわりの、小さな響き。頭と終わりがつながるよう、輪にして重ねる
    t = np.arange(int(1.4 * RATE)) / RATE
    room = RANDOM.standard_normal(len(t)) * np.exp(-t / 0.30) * np.minimum(1, t / 0.006)
    spread = np.fft.rfftfreq(LOOP, 1 / RATE)
    room = np.fft.rfft(np.pad(room, (0, LOOP - len(room)))) / (1 + (spread / 3200) ** 2)
    wet = np.fft.irfft(np.fft.rfft(out) * room, LOOP)
    return out + wet * 0.15 * np.sqrt((out ** 2).mean() / (wet ** 2).mean()) * 2.2


def main():
    SITE.mkdir(parents=True, exist_ok=True)
    seen = HERE.parent / 'node_modules/.cache/band'
    seen.mkdir(parents=True, exist_ok=True)
    whole = 0
    for name in SCORE:
        x = play(name)
        level = bgm.loudness(np.repeat(np.concatenate([x, x])[:, None], 2, 1))[0]
        x *= 10 ** ((LOUD[name] - level) / 20)
        whole = whole + x
        edge = int(EDGE * RATE)
        full = np.concatenate([x[-edge:], x, x[:edge]]).astype(np.float32)
        subprocess.run([bgm.FFMPEG, '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(RATE), '-i', '-', '-c:a', 'libmp3lame', '-b:a', '80k', str(SITE / f'{name}.mp3')], input=full.tobytes(), check=True)
        np.save(seen / f'{name}.npy', x.astype(np.float32))
        print(f'{name}: {len(x) / RATE:.3f} s, peak {np.abs(x).max():.2f}, {(SITE / f"{name}.mp3").stat().st_size // 1024} KB')
    print(f'together: peak {np.abs(whole).max():.2f}, {bgm.loudness(np.repeat(np.concatenate([whole, whole])[:, None], 2, 1))[0]:.1f} LUFS')


if __name__ == '__main__':
    main()
