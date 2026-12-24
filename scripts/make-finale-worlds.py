"""名前を呼んだあとの幕切れの、大爆発（src/lib/finale/universe.ts）で使う絵を作る。GPT や自分では描かず、本物の写真とゲームの場面を使う。

  finale-worlds.webp … 飛び散るかけらの中に見える、ゲームの世界。各ゲームの公式ページ（Steam のストア、League of Legends だけは Riot の Universe、
                       ASTRO BOT は PlayStation）にある場面の画像。横長 16:9 を、左上から行ごとに 4 枚ずつ並べる
  finale-sky.webp    … 背景の宇宙。オリオン大星雲（NASA/JPL-Caltech/STScI、PIA01322。パブリックドメイン）。いちばん明るい所を真ん中に置く
  finale-shell.webp  … 真ん中から押し広がる、星の爆発の残骸。カシオペヤ座 A（NASA, ESA, CSA, STScI。パブリックドメイン）

使い方: python scripts/make-finale-worlds.py（Pillow と numpy が要る）
"""
import io
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
OUT = Path(__file__).resolve().parent.parent / 'src/assets/illustrations'
WIDTH, HEIGHT, COLS = 960, 540, 4
# 隅の小さな断り書きが入らないよう、少しだけ内側を使う（左・上・右・下）
INSET = (0.03, 0.02, 0.97, 0.94)
STEAM = 'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/'
GAMES = [
    (STEAM + '1850570/ss_7e7e3b8e580aa46d650a6dbb5d87e3b4f61c29d3.1920x1080.jpg',),  # DEATH STRANDING
    (STEAM + '1091500/ss_872822c5e50dc71f345416098d29fc3ae5cd26c1.1920x1080.jpg',),  # Cyberpunk 2077
    (STEAM + '620/ss_6a4f5afdaa98402de9cf0b59fed27bab3256a6f4.1920x1080.jpg',),  # Portal 2
    (STEAM + '1245620/ss_943bf6fe62352757d9070c1d33e50b92fe8539f1.1920x1080.jpg',),  # ELDEN RING
    (STEAM + '881020/ss_cdda0cdcd1f5aec78bb9edea1fa7d80feaf46d77.1920x1080.jpg',),  # GRANBLUE FANTASY: Relink
    (STEAM + '753640/ss_ec95a283483f0438be40d033f08b9d956e748d54.1920x1080.jpg',),  # Outer Wilds
    (STEAM + '813230/ss_f9f088275737d81e0eb998e0c076282c5c1955c3.1920x1080.jpg', (0.06, 0, 0.94, 0.88)),  # ANIMAL WELL
    (STEAM + '1593500/ss_1bd99270dcbd4ff9fe9c94b0d9c8ffc50ebb42c7.1920x1080.jpg', (0.06, 0, 0.94, 0.87)),  # God of War
    (STEAM + '1426210/ss_6f7b65b8613afbcb2616bff8ed0283d0629b6572.1920x1080.jpg',),  # It Takes Two
    (STEAM + '1888930/ss_8cd55ab975b2e47f4d4d9a0da4ae6948040ef807.1920x1080.jpg',),  # The Last of Us
    ('https://cmsassets.rgpub.io/sanity/images/dsfx7636/universe/1a75d072fa01ec3d0cda3f87fc1bf18dce736424-5000x2811.jpg',),  # League of Legends
    (STEAM + '2909400/ss_45513682d4c2e77b2a89e7bea00ec2851c110116.1920x1080.jpg',),  # FINAL FANTASY VII REBIRTH
    (STEAM + '2215430/ss_21d0dcbd4c37f7d3fadfafad3c6cd729d616ec7d.1920x1080.jpg',),  # Ghost of Tsushima
    (STEAM + '275850/ss_b793cc63903d6e2f5602c59adc880c585c7a856a.1920x1080.jpg',),  # No Man's Sky
    ('https://image.api.playstation.com/vulcan/ap/rnd/202405/3117/729ca560be7f771bd6f39c0151d49846bf8429ea2526920a.jpg',),  # ASTRO BOT
    (STEAM + '374320/ss_5efd318b85a3917d1c6e717f4cb813b47547cd6f.1920x1080.jpg',),  # DARK SOULS III
]
SKY = 'https://images-assets.nasa.gov/image/PIA01322/PIA01322~orig.jpg'
SHELL = 'https://thumb.wikimedia.org/wikipedia/commons/thumb/7/73/Cassiopeia_A_%28NIRCam_Image%29_%282023-149%29.png/1920px-Cassiopeia_A_%28NIRCam_Image%29_%282023-149%29.png'


def fetch(url):
    ask = urllib.request.Request(url, headers={'User-Agent': 'image-build-script/1.0'})
    return Image.open(io.BytesIO(urllib.request.urlopen(ask, timeout=90).read())).convert('RGB')


def without_bars(picture):
    """上下の黒い帯を落とす"""
    lit = np.asarray(picture.convert('L')).mean(axis=1) > 7
    spans = np.flatnonzero(np.diff(np.concatenate(([0], lit, [0])))).reshape(-1, 2)
    top, bottom = max(spans, key=lambda span: span[1] - span[0])
    return picture.crop((0, top, picture.width, bottom))


def framed(picture, box):
    """box の中を、16:9 で切り取る"""
    w, h = picture.size
    x0, y0, x1, y1 = box[0] * w, box[1] * h, box[2] * w, box[3] * h
    wide = min(x1 - x0, (y1 - y0) * WIDTH / HEIGHT)
    tall = wide * HEIGHT / WIDTH
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    return picture.resize((WIDTH, HEIGHT), Image.LANCZOS, box=(cx - wide / 2, cy - tall / 2, cx + wide / 2, cy + tall / 2))


def graded(picture):
    """暗い絵と明るい絵の差を縮める。飛んでいる間は一瞬しか見えないので、少しだけ鮮やかにする"""
    a = np.asarray(picture, dtype=np.float64) / 255
    light = (a @ (0.2126, 0.7152, 0.0722)).mean()
    a = a ** np.clip(np.log(0.38) / np.log(np.clip(light, 0.02, 0.9)), 0.62, 1.2)
    gray = (a @ (0.2126, 0.7152, 0.0722))[..., None]
    return Image.fromarray((np.clip(gray + (a - gray) * 1.12, 0, 1) * 255).round().astype('uint8'))


def world(game):
    url, *box = game
    return graded(framed(without_bars(fetch(url)), box[0] if box else INSET))


def centred(picture, x, y, half, size):
    """(x, y) を真ん中にして切り取る。half は、横と縦の半分の長さ（絵の幅に対する割合）"""
    w, h = picture.size
    cx, cy, dx, dy = x * w, y * h, half[0] * w, half[1] * w
    return picture.resize(size, Image.LANCZOS, box=(cx - dx, cy - dy, cx + dx, cy + dy))


if __name__ == '__main__':
    with ThreadPoolExecutor(8) as pool:
        worlds = list(pool.map(world, GAMES))
    sheet = Image.new('RGB', (WIDTH * COLS, HEIGHT * (len(worlds) // COLS)))
    for i, picture in enumerate(worlds):
        sheet.paste(picture, (i % COLS * WIDTH, i // COLS * HEIGHT))
    sheet.save(OUT / 'finale-worlds.webp', quality=74, method=6)
    centred(fetch(SKY), 0.43, 0.46, (0.42, 0.28), (1920, 1280)).save(OUT / 'finale-sky.webp', quality=80, method=6)
    shell = np.asarray(centred(fetch(SHELL), 0.5, 0.47, (0.47, 0.47), (1024, 1024)), dtype=np.float64) / 255
    # 足し合わせて描くので、宇宙の暗がりを 0 に落とし、四角い縁が見えないよう、外側へ消す
    y, x = np.mgrid[-1:1:1024j, -1:1:1024j]
    shell = np.clip((shell - 0.075) / 0.925, 0, 1) * np.clip((1.0 - np.hypot(x, y)) / 0.22, 0, 1)[..., None]
    Image.fromarray((shell * 255).round().astype('uint8')).save(OUT / 'finale-shell.webp', quality=78, method=6)
    for path in sorted(OUT.glob('finale-*.webp')):
        print(path.name, path.stat().st_size // 1024, 'KB')
