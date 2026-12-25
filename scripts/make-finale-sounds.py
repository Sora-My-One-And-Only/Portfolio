"""幕切れの効果音（public/audio/omote/finale-*.mp3）を、元の音から切り出して重ねる。

元の音は AI Music の 输出成品/SE/通关演出（ElevenLabs で作ったもの）。どれを使い、どこから切り、どの大きさで重ねるかは、
すべて GPT に聴き比べてもらって決めた。大きさは手形 1 つを 1 とした比で、できたファイルに含めてある。

使い方: python scripts/make-finale-sounds.py <元の音のフォルダ> <ffmpeg の場所>
"""
import subprocess
import sys
from pathlib import Path

SOURCE, FFMPEG = Path(sys.argv[1]), sys.argv[2]
OUT = Path(__file__).parent.parent / 'public/audio/omote'
RATE = 44100


def part(name, start, length, volume, at=0.0, fade_in=0.003, fade_out=0.02, speed=1.0, backwards=False):
    """元の音の 1 か所。volume は数か、切り出した所からの秒 t の式。at は重ね始める時刻、speed は速さ（高さも一緒に変わる）。backwards は逆さに流す"""
    lasts = length / speed
    chain = [f'atrim={start}:{start + length}', 'asetpts=PTS-STARTPTS', 'aformat=channel_layouts=mono', f'aresample={RATE}']
    if backwards:
        chain += ['areverse']
    if speed != 1:
        chain += [f'asetrate={RATE * speed:.0f}', f'aresample={RATE}']
    chain += [f"volume='{volume}':eval=frame", f'afade=t=in:d={fade_in}', f'afade=t=out:st={max(0, lasts - fade_out):.3f}:d={fade_out}', f'adelay={round(at * 1000)}']
    return name, ','.join(chain)


def make(out, *parts):
    inputs = [value for name, _ in parts for value in ('-i', str(SOURCE / f'{name}.mp3'))]
    chains = ';'.join(f'[{i}]{chain}[p{i}]' for i, (_, chain) in enumerate(parts))
    mix = ''.join(f'[p{i}]' for i in range(len(parts))) + f'amix=inputs={len(parts)}:normalize=0:duration=longest'
    subprocess.run([FFMPEG, '-v', 'error', '-y', *inputs, '-filter_complex', f'{chains};{mix}', '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '96k', str(OUT / f'{out}.mp3')], check=True)


# 手形：粘る手のひらと、ガラスを叩く音。間を詰めて鳴らすので、別々に置いて組み合わせる
make('finale-hand-01', part('HandTar_01', 0.14, 0.34, 1, fade_out=0.11))
make('finale-hand-02', part('HandTar_02', 0.09, 0.32, 0.9, fade_out=0.12))
make('finale-hand-03', part('HandTar_03', 0.065, 0.34, 0.94, fade_out=0.1))
make('finale-slap-01', part('GlassSlap_01', 0.02, 0.36, 0.32, fade_out=0.08))
make('finale-slap-02', part('GlassSlap_02', 0.02, 0.28, 0.64, fade_out=0.08))
make('finale-press', part('HandTarMany_01', 0.54, 4.55, 0.2, fade_in=1.2, fade_out=0.4, speed=0.9))
# ひび：割れる音に、映像が乱れる音を、実際に割れる瞬間へ合わせて足す
for i, (name, start, volume, late, length, glitch) in enumerate([
    ('GlassCrack_02', 0.06, 0.825, 0.135, 0.13, 0.075), ('GlassCrack_01', 0.16, 0.85, 0.29, 0.14, 0.09),
    ('GlassCrack_04', 0.16, 0.74, 0.37, 0.15, 0.095), ('GlassCrack_03', 0.16, 0.80, 0.225, 0.17, 0.105),
], 1):
    make(f'finale-crack-0{i}', part(name, start, 0.95, volume, fade_out=0.2), part('Glitch_02', 0.08, length, glitch, at=late, fade_out=0.01))
make('finale-strain', part('GlassStrain_01', 0.25, 3.4, '0.18+0.37*t/3.4', fade_in=0.05, fade_out=0.06))
make('finale-break', part('WindowBreak_02', 0.08, 2.45, 0.56, fade_out=0.4))
# うさぎ：飛び出す瞬間と、消える瞬間に、映像が乱れる
make('finale-rush', part('FaceRush_02', 0.81, 0.48, 1.25, fade_out=0.01), part('Glitch_01', 0.05, 0.3, 0.135), part('Glitch_02', 0.08, 0.28, 0.115, at=0.5))
# 黒い穴：低く生まれ、渦が育ち、最後に 1 点へつぶれて、ぷつりと消える
make('finale-hole',
     part('HoleBirth_01', 0.08, 2.75, 1.2, fade_out=0.5),
     part('BlackHole_01', 0.48, 6.2, 0.43, at=0.3, fade_in=0.2, fade_out=0.65),
     part('BlackHole_02', 0, 6.2, 0.55, at=0.3, fade_in=0.2, fade_out=0.65),
     part('Glitch_02', 0.12, 0.135, 0.065, at=1.85), part('Glitch_01', 0.09, 0.17, 0.09, at=4.32),
     part('HoleImplode_01', 0, 1.68, 0.89, at=4.82, fade_out=0.004))
# 巻き込まれるかけら。まわりを回らせるので、別に置く
make('finale-debris', part('HoleDebris_01', 0, 6, 0.32, fade_in=0.2, fade_out=0.06, speed=0.9677))
# 大爆発：衝撃のあと、低い流れが続き、かけらの群れが 2 度通りすぎる。画面はもう割れないので、割れる音は重ねない。
# 2 度目の群れは、かけらがほどけるころに消え、低い流れだけが、表紙の宇宙に溶け合うまで残る（時刻は score.ts の BANG から数える）
make('finale-bang',
     part('BigBang_01', 0, 5, 0.8, fade_out=1),
     part('HoleDebris_01', 1.2, 3.6, 0.5, at=0.9, fade_in=0.6, fade_out=0.8),
     part('HoleDebris_01', 1.2, 2.3, 0.33, at=3, fade_in=0.8, fade_out=1.3, speed=0.86),
     part('BlackHole_02', 1.2, 5.3, 0.17, at=0.5, fade_in=1, fade_out=3.4, speed=0.74))
# 芯でめくれていく標志：紙がはじける乾いた音に、ページが風を切る音を添える。何度も続けて鳴らすので、2 つを替わる替わる使う（ここだけは、波形を見て決めた）
make('finale-flip-01', part('../锁住的卡片/Flip_01', 0.565, 0.13, 0.3, fade_out=0.07), part('HoleDebris_01', 2.1, 0.2, '0.5*sin(PI*t/0.15)', fade_in=0.02, fade_out=0.09, speed=1.35))
make('finale-flip-02', part('../锁住的卡片/Flip_02', 0.24, 0.13, 0.42, fade_out=0.07), part('HoleDebris_01', 3.3, 0.2, '0.5*sin(PI*t/0.15)', fade_in=0.02, fade_out=0.09, speed=1.35))
# めくれ終わって、最後の標志が残る：まわりの音が吸い寄せられ、低く落ち着いて、消えていく。落ち着く瞬間は、鳴り始めて 1.3 秒後（score.ts の LANDS）
make('finale-arrive',
     part('BigBang_01', 0, 1.45, 0.104, fade_in=0.45, fade_out=0.15, backwards=True),
     part('BigBang_01', 0.35, 3, 0.104, at=1.3, fade_in=0.03, fade_out=2.6, speed=0.8))
