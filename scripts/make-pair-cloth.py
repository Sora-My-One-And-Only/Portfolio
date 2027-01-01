"""
It Takes Two の世界の、部品に着せる布：GPT が描いた布の質感（色・高さ）を染め、左上から光を当てて、くり返せる 1 枚にして、src/assets/textures/pair/ へ置く。
使うのは src/styles/world-pair.css（縫い付けたボタン・題名の布）と world-pair-sections.css（キルト・しおり）。
柄は、布の上に描かず、糸から作る：格子は、濃い糸と淡い糸を織り合わせ、水玉は、糸の山にだけ色をのせ、小さな点は、糸を 1 目ずつ浮かせ、ひし形は、綿を押さえて縫う。絵本の紙の目も、ここで作る。
使い方: python -X utf8 scripts/make-pair-cloth.py <標志の second フォルダ>
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

from tiling import bytes_of, leaning, linear, read, shown, whole

FROM = Path(sys.argv[1]) / 'paint/gpt'
OUT = Path(__file__).resolve().parents[1] / 'src/assets/textures/pair'
EYE = np.array([.2126, .7152, .0722])
# 左上の手前から当たる光（ページの影も、右下へ落ちている）
SUN = np.array([-0.46, 0.50, 0.73]) / np.linalg.norm([-0.46, 0.50, 0.73])


def ink(code): return linear(np.array([int(code[i:i + 2], 16) for i in (1, 3, 5)]) / 255)
def grid(a): return np.mgrid[:a.shape[0], :a.shape[1]].astype(float)
def step(a, wide): return np.clip(a / wide + 0.5, 0, 1)[..., None]


def soft(a, s):
    """くり返しの絵を、端をつないだまま、ぼかす"""
    down, along = np.fft.fftfreq(a.shape[0])[:, None], np.fft.fftfreq(a.shape[1])
    return np.fft.ifft2(np.fft.fft2(a) * np.exp(-2 * (np.pi * s) ** 2 * (down ** 2 + along ** 2))).real


def cloth(name, deep, hollow=0.5, plump=0.0, part=1.0):
    """布の 1 枚：明るさの割合（平均 1）と、高さ。deep は、絵の幅に対する、糸の厚み。hollow は、糸の谷の暗さ、plump は、山を丸くふくらませる割合、part は、使う広さ"""
    both = np.stack([linear(read(FROM / name, 'base')[..., :3]) @ EYE, read(FROM / name, 'height')], -1)
    if part < 1:
        n = int(both.shape[0] * part)
        both = whole(both[:n, :n])
        both = np.stack([fitted(both[..., k], n, n) for k in range(2)], -1)
    seen, high = both[..., 0], both[..., 1]
    high = high * (1 - plump) + soft(high, high.shape[0] / 50) * plump
    lit = np.clip(leaning(high, deep) @ SUN, 0, None) / SUN[2]
    shut = np.clip(1 - hollow * np.clip(soft(high, high.shape[0] / 90) - high, 0, 1) * 2.2, 0.15, 1)
    tone = (seen / seen.mean()) ** 0.7 * (0.34 + 0.66 * lit) * shut
    return tone / tone.mean(), high


def dyed(tone, firm=0.8):
    """染めた布の明るさ。上に文字がのるので、明るさの幅を firm で詰め、糸の照りも、白く浮かないように抑える。陰では、染めの色を、少し濃くする（掛ける色 → 布の色）"""
    k = np.clip(tone, 0.05, None) ** firm
    k = np.where(k > 1, 1 + (k - 1) / (1 + 0.9 * (k - 1)), k)
    k = (k / k.mean())[..., None]
    return lambda dye: dye ** (1 + 0.14 * np.clip(1 - k, 0, 1)) * k


def fitted(a, wide, high): return np.asarray(Image.fromarray(a.astype(np.float32)).resize((wide, high), Image.LANCZOS))


def save(name, light, wide, high=0, quality=82):
    """置く大きさ（px）の 2 倍で書き出す（細かい画面のため）"""
    high = high or wide
    light = np.stack([fitted(light[..., k], wide * 2, high * 2) for k in range(3)], -1)
    file = OUT / f'cloth-{name}.webp'
    bytes_of(shown(light)).save(file, quality=quality, method=6)
    print(f'{name:8} {wide} x {high}  {file.stat().st_size / 1024:.0f} KB  明るさ {(light @ EYE).mean():.3f}  上の 2% {np.percentile(light @ EYE, 98):.3f}', flush=True)


def veil(name, rgb, thick, wide):
    """布や紙の色を変えずに、上から重ねられる、透ける絵"""
    a = np.concatenate([np.broadcast_to(rgb, (*thick.shape, 3)), thick[..., None] * 255], -1)
    file = OUT / f'cloth-{name}.webp'
    Image.fromarray(np.clip(a + 0.5, 0, 255).astype(np.uint8)).save(file, lossless=True, method=6)
    print(f'{name:8} {wide} x {wide}  {file.stat().st_size / 1024:.0f} KB  濃さ {thick.mean():.3f}〜{thick.max():.3f}', flush=True)


def ribbon(tone, wide):
    """しおりのリボンは 4 色あるので、染めずに、うねの影（黒）と照り（白）だけにする"""
    k = np.clip(fitted(tone, wide * 2, wide * 2), 0.05, None) ** (0.75 / 2.4)
    veil('ribbon', np.where(k > 1, 255, 0)[..., None], np.where(k > 1, (k - 1) * 0.67, 1 - k), wide)


def paper(wide):
    """漉いた紙の、ゆるい波と繊維の影。絵本のページは、長さに合わせて伸びるので、本の絵には焼かず、同じ大きさのまま並べて重ねる"""
    tone, _ = cloth('paper-rag', 0.0036, 0.02)
    k = fitted(soft(tone, tone.shape[0] / 420), wide, wide) ** (1 / 2.4)
    veil('paper', np.array([116, 74, 34]), np.round(np.clip(np.percentile(k, 98) - k, 0, 0.2) * 0.95 * 255) / 255, wide)


def threads(high, columns, rows):
    """平織りの、どちらの糸が上か（True は縦糸）と、糸の番号（横へ・下へ）・その始まりの高さ（画素）"""
    (n, _), (y, x) = high.shape, grid(high)
    start = lambda line, count: min(np.arange(0, n / count, 0.5), key=lambda k: line[np.round(np.arange(count) * n / count + k).astype(int) % n].mean())
    left, top = start(high.mean(0), columns), start(high.mean(1), rows)
    u, v = (x - left) * columns / n, (y - top) * rows / n
    # 糸の筋は、糸の向きに走るので、高さの変わる向きで、どちらの糸かが分かる。市松の並びと合わせて、迷いをなくす
    steep = lambda axis: soft((np.roll(high, -1, axis) - np.roll(high, 1, axis)) ** 2, n / columns * 0.18)
    grain = (steep(1) - steep(0)) / (steep(1) + steep(0) + 1e-9)
    weave = np.sin(np.pi * u) * np.sin(np.pi * v)
    weave *= np.sign((weave * grain).sum())
    return weave + 0.6 * grain > 0, np.floor(u).astype(int), np.floor(v).astype(int), int(top)


def cotton():
    """木綿の平織り。赤い水玉は刷り、青い格子は、濃い糸と淡い糸の織り"""
    tone, high = cloth('s3-cotton', 0.045)
    wear, (y, x) = dyed(tone), grid(high) / high.shape[0]
    far = np.minimum(*(np.hypot(((x * 5 + a) % 1 - 0.5) / 5 * 187, ((y * 4 + a) % 1 - 0.5) / 4 * 166) for a in (0, 0.5)))
    dot = step(5.6 - far + (high - 0.55) * 1.6, 0.7)
    save('dots', wear(ink('#98281f')) * (1 - dot) + wear(ink('#b34538')) * dot, 187, 166)
    up, i, j, top = threads(high, 36, 32)
    pale = np.where(up, i % 6 < 3, j % 6 < 3)[..., None]
    # 32 段のうち、格子の割り切れる 30 段を使う。継ぎ目は、糸と糸の谷に来る
    save('check', (wear(ink('#2a6b84')) * pale + wear(ink('#15495d')) * (1 - pale))[top:top + 1125], 187, 156)


def canvas():
    """太い糸の帆布に、1 目ずつ、淡い糸を浮かせる"""
    tone, high = cloth('cloth-canvas', 0.05)
    wear, (up, i, j, top) = dyed(tone), threads(high, 24, 26)
    lift = np.isin(i % 6 * 10 + j % 6, (0, 33)) & up if up[(i % 6 == 0) & (j % 6 == 0)].mean() > 0.5 else np.isin(i % 6 * 10 + j % 6, (1, 34)) & up
    lift = lift[..., None]
    save('canvas', (wear(ink('#85450d')) * (1 - lift) + wear(ink('#b87a3a')) * lift)[top:top + 945], 156, 144)


def quilted():
    """綾織りの下に綿を入れて、ひし形に押さえて縫う"""
    tone, _ = cloth('s3-denim', 0.05)
    tone = np.tile(fitted(tone, 504, 504), (2, 2))
    y, x = grid(tone) / tone.shape[0] * 126
    far, along = np.full(tone.shape, 1e9), np.zeros(tone.shape)
    for way in (1, -1):
        off = np.abs(((x + way * y) / 42 + 0.5) % 1 - 0.5) * 42 / 2 ** 0.5
        along = np.where(off < far, (x - way * y) / 2 ** 0.5, along)
        far = np.minimum(far, off)
    # 縫い目へ向かって布が沈む。左上を向いた側は明るく、右下を向いた側は暗い
    lean = np.zeros(tone.shape)
    for way in (1, -1):
        p = (((x + way * y) / 42 + 0.5) % 1 - 0.5) * 42 / 2 ** 0.5
        lean += (0.5 if way == 1 else 0.12) * np.sign(p) * np.exp(-np.abs(p) / 3.4)
    wear = dyed(tone ** 0.62 * (1 - 0.34 * np.exp(-far / 2.6)) * (1 + 0.55 * lean), 1.0)
    stitch = step(1.05 - far, 0.5) * step(1.9 - np.abs((along / 5.94) % 1 - 0.5) * 5.94, 0.6)
    save('twill', wear(ink('#623b7d')) * (1 - stitch) + ink('#957bad') * stitch * (0.8 + 0.2 * tone[..., None]), 126)


def plain():
    """無地：うね織りのコール天・縫い付けたボタンのフェルト・しおりのリボン"""
    save('rib', dyed(cloth('s3-corduroy', 0.07, 0.6, plump=0.55)[0], 0.9)(ink('#506420')), 99)
    felt = dyed(cloth('s3-felt', 0.034, 0.4, plump=0.25, part=0.5)[0], 1.05)
    save('red', felt(ink('#b92f24')), 130)
    save('blue', felt(ink('#1f6a84')), 130)
    ribbon(cloth('s3-corduroy', 0.07, 0.6, plump=0.7)[0], 36)
    # 生成りの木綿。小さな文字の下に敷くので、織り目は、かすかに見えるだけにする
    save('cream', dyed(cloth('s3-cotton', 0.03, 0.3)[0], 0.085)(ink('#fff6e4')), 187, 166)
    paper(320)


if __name__ == '__main__':
    cotton(); canvas(); quilted(); plain()
