"""
2026 年 12 月から足した世界の、音の作り方。1 つの世界を 1 ファイルに書く（make-world-sounds.py が、ここから読む）。

どれも、1 つの世界を 1 人の GPT 6.3 に任せた：画面と入るときの絵を見て音の材料と調を決め、ElevenLabs で作り、
自分で聴いて切り、ページぜんたいを曲と重ねて聴いて直した。数字は、そのとき GPT が決めたもの。
SONG は、曲の大きさの上げ下げ（dB）、BARS は、絵がいつも拍に乗っている世界の曲の、速さ（1 分に何拍か）と
はじめの小節の頭（秒）で、どちらも make-world-bgm.py が読む。CUES は {役目: (長さ, 消えぎわ, 大きさの目安)}、
MIXES は {'<世界>-<役目>': (長さ, [(元の音, 始まり, 長さ, 速さ, 大きさ, 鳴り始め, 残す高さ, 消える長さ), ...])}。
"""
from importlib import import_module
from pathlib import Path

WORLDS = {file.stem: import_module(f'.{file.stem}', __package__) for file in sorted(Path(__file__).parent.glob('[a-z]*.py'))}
