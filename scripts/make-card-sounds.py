"""鍵のかかった項目の音（public/audio/omote/pencil-*.mp3・tear-*.mp3・card-flip.mp3）を、元の音から切り出す。

元の音は AI Music の 输出成品/SE/锁住的卡片（ElevenLabs で作ったもの）。どれを使い、どこから切り、どの大きさにするかは、
GPT に聴き比べてもらって決めた。大きさは pencil-soft-01 を 1 とした比と、最後に上げる量（dB）で、できたファイルに含めてある。

使い方: python scripts/make-card-sounds.py <元の音のフォルダ> <ffmpeg の場所>
"""
import subprocess
import sys
from pathlib import Path

SOURCE, FFMPEG = Path(sys.argv[1]), sys.argv[2]
OUT = Path(__file__).parent.parent / 'public/audio/omote'

# できる音, 元の音, 切り出す所（秒）, 長さ, 大きさ, 出だしと終わりのなめらかさ（秒）, 最後に上げる量（dB）
CUTS = [
    ('pencil-soft-01', 'Draw_03', 7.45, 0.95, 1.25, 0.015, 0.05, 17),
    ('pencil-soft-02', 'Draw_03', 8.94, 0.95, 1.10, 0.015, 0.05, 17),
    ('pencil-hard-01', 'Scribble_01', 0.48, 2.40, 0.82, 0.014, 0.055, 13),
    ('pencil-hard-02', 'Scribble_02', 2.19, 2.40, 1.00, 0.014, 0.055, 13),
    ('pencil-stroke-01', 'Stroke_01', 4.36, 0.37, 0.95, 0.009, 0.018, 15),
    ('pencil-stroke-02', 'Draw_02', 7.03, 0.32, 0.39, 0.009, 0.018, 17),
    ('tear-01', 'Signal_01', 0.97, 0.50, 0.50, 0.015, 0.05, 13),
    ('tear-02', 'Signal_02', 2.98, 0.65, 0.22, 0.02, 0.06, 13),
    ('tear-03', 'Rip_01', 3.89, 0.42, 0.46, 0.015, 0.03, 17),
    ('tear-04', 'Rip_02', 4.23, 0.66, 0.31, 0.02, 0.06, 17),
    ('card-flip', 'Flip_01', 0.22, 0.62, 0.065, 0.008, 0.025, 8),
]

for out, name, start, length, volume, fade_in, fade_out, gain in CUTS:
    chain = (f'atrim={start}:{start + length},asetpts=PTS-STARTPTS,aformat=channel_layouts=mono,volume={volume},volume={gain}dB,'
             f'afade=t=in:d={fade_in},afade=t=out:st={length - fade_out:.3f}:d={fade_out}')
    subprocess.run([FFMPEG, '-v', 'error', '-y', '-i', str(SOURCE / f'{name}.mp3'), '-af', chain,
                    '-ar', '44100', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '96k', str(OUT / f'{out}.mp3')], check=True)
