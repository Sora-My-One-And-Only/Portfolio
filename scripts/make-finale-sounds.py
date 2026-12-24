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


def part(name, start, length, volume, at=0.0, fade_in=0.003, fade_out=0.02, speed=1.0):
    """元の音の 1 か所。volume は数か、切り出した所からの秒 t の式。at は重ね始める時刻、speed は速さ（高さも一緒に変わる）"""
    lasts = length / speed
    chain = [f'atrim={start}:{start + length}', 'asetpts=PTS-STARTPTS', 'aformat=channel_layouts=mono', f'aresample={RATE}']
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


def hit(name, start, length, volume, lands, beat, speed=1.0, fade_out=0.2):
    """割れる音を、いちばん強く鳴る瞬間（切り出した所から lands 秒）が、beat に来るように置く。2 つの音がずれると、二度鳴って聞こえる"""
    return part(name, start, length, volume, at=beat - lands / speed, fade_out=fade_out, speed=speed)


# 大爆発：衝撃と、ガラスの世界が飛び散る音。続けて、画面を突き破って次の宇宙へ抜けるたびに割れる（時刻は score.ts の GATES に合わせる）。
# 最後の 1 回は、里版の静けさへ渡すため、早めに消す
THROUGH = 0.04
GATES = [beat + THROUGH for beat in (0.62, 1.28, 1.96, 2.7)]
make('finale-bang', part('BigBang_01', 0, 4.4, 0.8, fade_out=1.4), part('WorldsBurst_01', 0.96, 4.04, 0.19, at=0.1, fade_out=1.2),
     hit('GlassCrack_01', 0.16, 0.95, 0.954, 0.165, GATES[0], 1.04), hit('WindowBreak_02', 0.08, 2.2, 0.177, 0.092, GATES[0], 1.196, 0.4),
     hit('GlassCrack_04', 0.16, 0.95, 0.74, 0.252, GATES[1]), hit('WindowBreak_02', 0.08, 2.0, 0.177, 0.092, GATES[1], 1.05, 0.4),
     hit('GlassCrack_03', 0.16, 0.95, 0.897, 0.088, GATES[2], 0.97), hit('WindowBreak_02', 0.08, 1.8, 0.199, 0.092, GATES[2], 0.92, 0.4),
     hit('WindowBreak_02', 0.08, 0.76, 0.445, 0.092, GATES[3], 0.88, 0.44))
