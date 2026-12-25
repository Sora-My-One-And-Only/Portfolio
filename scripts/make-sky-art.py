"""
碧の空の世界の絵をまとめる。雲は、空の写真（Poly Haven の kloofendal_48d_partly_cloudy_puresky、CC0）から切り抜き、船・島・道具は Blender の自作。
作業フォルダに、あいだの絵を置きながら、順に進める：
  1. python -X utf8 scripts/make-sky-art.py cloud 作業フォルダ 空の写真.jpg
  2. python -X utf8 scripts/make-sky-art.py paper 作業フォルダ
  3. node scripts/draw-mark.mjs のあと、scripts/scenes/ の sky_ship.py（ship-hero・ship-away）・sky_isle.py（isle-*）・sky_props.py（prop-*）で描く
  4. blender -b --factory-startup -P scripts/scenes/sky_brush.py -- 作業フォルダ pano-l:8 pano-a:8 paper:4 map:3
  5. python -X utf8 scripts/make-sky-art.py pack 作業フォルダ   → src/assets/textures/sky/（並べた場所は、voyage.ts の表と同じ）
"""
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

Image.MAX_IMAGE_PIXELS = None
OUT = Path(__file__).resolve().parent.parent / 'src/assets/textures/sky'
step, work = sys.argv[1], Path(sys.argv[2])


def smooth(x, low, high):
    t = np.clip((x - low) / (high - low), 0, 1)
    return t * t * (3 - 2 * t)


def box(x, r, axis):
    x = np.moveaxis(x, axis, 0)
    n = 2 * r + 1
    pad = np.pad(x, [(r + 1, r)] + [(0, 0)] * (x.ndim - 1), mode='edge')
    c = np.cumsum(pad, 0, dtype=np.float64)
    return np.moveaxis(((c[n:] - c[:-n]) / n).astype(np.float32), 0, axis)


def blur(x, r):
    for _ in range(3):
        x = box(box(x, r, 0), r, 1)
    return x


def label(mask):
    """つながったかたまりごとに番号を付ける（行ごとの続きを、上の行とつないでいく）"""
    out, parent, before = np.zeros(mask.shape, np.int32), [0], []

    def root(i):
        while parent[i] != i:
            parent[i] = parent[parent[i]]
            i = parent[i]
        return i

    for y, row in enumerate(mask):
        d, runs, j = np.diff(np.concatenate(([0], row.view(np.int8), [0]))), [], 0
        for s, e in zip(np.flatnonzero(d == 1), np.flatnonzero(d == -1)):
            me = 0
            while j < len(before) and before[j][1] <= s:
                j += 1
            k = j
            while k < len(before) and before[k][0] < e:
                r = root(before[k][2])
                if me:
                    parent[max(me, r)] = min(me, r)
                    me = min(me, r)
                else:
                    me = r
                k += 1
            if not me:
                me = len(parent)
                parent.append(me)
            out[y, s:e] = me
            runs.append((s, e, me))
        before = runs
    return np.array([root(i) for i in range(len(parent))])[out]


def grey(x):
    return Image.fromarray((np.clip(x, 0, 1) * 255).astype(np.uint8))


def load(name, mode='L'):
    return np.asarray(Image.open(work / f'{name}.png').convert(mode)).astype(np.float32)


# ---- 1. 雲：空の写真の帯から、濃さ（A）と明るさ（L）を取り出す -------------------------------------
WIDE, TOP, BOTTOM = 8192, 430, 2060


def coarse(x, q, cell):
    """広い範囲ごとの、低いほう（高いほう）の値"""
    h, w = x.shape
    gh, gw = h // cell, w // cell
    b = x[:gh * cell, :gw * cell].reshape(gh, cell, gw, cell).transpose(0, 2, 1, 3).reshape(gh, gw, -1)
    g = np.percentile(b, q, axis=2).astype(np.float32)
    g = np.concatenate([g[:, -4:], g, g[:, :4]], 1)
    for axis in (0, 1):
        g = (np.min if q < 50 else np.max)([np.roll(g, k, axis) for k in range(-2, 3)], 0)
    return np.asarray(Image.fromarray(blur(g, 1)[:, 4:-4]).resize((w, h), Image.BICUBIC))


def around(x, r):
    """左右がつながった絵の、ぼかし"""
    p = r * 3
    q = np.pad(x, ((p, p), (p, p)), mode='edge')
    q[:, :p], q[:, -p:] = q[:, WIDE:WIDE + p], q[:, p:2 * p]
    return blur(q, r)[p:-p, p:-p]


def cut_clouds(photo):
    a = np.asarray(Image.open(photo).convert('RGB').crop((0, TOP, WIDE, BOTTOM)), np.float32) / 255
    y = a @ np.array([.30, .59, .11], np.float32)
    # 青い空と白い雲は、赤と青の比で見分ける。空の青さは場所で違うので、まわりの空との差で決める
    ratio = a[..., 0] / np.maximum(a[..., 2], 1e-3)
    base = np.minimum(coarse(ratio, 6, 64), 0.80)
    matte = smooth(ratio, base + 0.30 * (1 - base), base + 0.72 * (1 - base))
    high = coarse(np.where(matte > .6, y, 0), 99, 64)
    light = np.clip((y - 0.55) / np.maximum(high - 0.55, .15), 0, 1)
    # 雲の中に空いた穴をふさぐ（空とつながっていない、小さな青い所。1/8 の大きさで数える）
    h, s = matte.shape[0], 8
    small = np.asarray(grey(matte).resize((WIDE // s, h // s), Image.BOX), np.float32) / 255
    ids = label(small < .35)
    count = np.bincount(ids.ravel())
    open_sky = np.isin(ids, [i for i in range(1, len(count)) if count[i] > 900 or (ids[0] == i).any()])
    hole = (~open_sky) & (small < .75)
    fill = np.asarray(grey(blur(hole.astype(np.float32), 1)).resize((WIDE, h), Image.BICUBIC), np.float32) / 255
    matte = np.maximum(matte, smooth(fill, .35, .8))
    np.savez_compressed(work / 'clouds.npz', matte=(matte * 255).astype(np.uint8), light=(light * 255).astype(np.uint8))

    # 太陽のまわりの大きな雲は、まん中が明るすぎて穴に見える。下の縁より上は、ぜんぶ雲で埋める
    A, bright = ((v * 255).astype(np.uint8).astype(np.float32) / 255 for v in (matte, light))
    x0, x1 = 4640, 7240
    part = A[:700, x0:x1]
    below = np.maximum.accumulate(blur(part, 3)[::-1], 0)[::-1]
    u = np.arange(x1 - x0, dtype=np.float32)
    keep = (smooth(u, 120, 520) * (1 - smooth(u, x1 - x0 - 700, x1 - x0 - 200)))[None]
    A[:700, x0:x1] = np.maximum(part, smooth(below, .35, .8) * keep)
    # 雲の中だけの平均との差。かすんだ遠くの雲も、近くの雲と同じ濃淡になる
    weight = A + 1e-3
    masked = lambda x, r: around(x * weight, r) / around(weight, r)
    m = masked(y, 46)
    local = np.clip(.56 + (y - m) / (np.sqrt(np.maximum(masked((y - m) ** 2, 46), 0)) + .010) * .21, 0, 1)
    # 上の大きな雲は、もとの明暗のまま。水平線に近づくほど、差のほうを使う
    t = smooth(np.arange(h, dtype=np.float32)[:, None], 700, 1150)
    L = bright * (1 - t) * .92 + local * t
    # 縁の暗いふちどりは、内側の明るさを広げて消す
    solid = (A > .9).astype(np.float32)
    near = around(L * solid, 3) / np.maximum(around(solid, 3), 1e-3)
    far = around(L * solid, 14) / np.maximum(around(solid, 14), 1e-3)
    seen = np.clip(around(solid, 3) * 6, 0, 1)
    grey(np.where(solid > 0, L, near * seen + far * (1 - seen))).save(work / 'pano-l.png')
    Image.fromarray((A * 255).astype(np.uint8)).save(work / 'pano-a.png')


# ---- 2. 羊皮紙と、空の地図。線は太らせておき、あとで絵筆の跡にまとめる -----------------------------
R = np.random.default_rng(8)
colour = lambda h: np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)


def mottle(h, w, cells, octaves=5):
    out, amp, total = np.zeros((h, w), np.float32), 1, 0
    for k in range(octaves):
        n = max(2, round(cells * 2 ** k))
        g = R.random((n + 1, max(2, round(n * w / h)) + 1)).astype(np.float32)
        out += amp * np.asarray(Image.fromarray(g).resize((w, h), Image.BICUBIC))
        total += amp
        amp *= .55
    return out / total


def sheet(w, h, rough, cells=7, base='f7edd6', stain='e7d2a8', burnt='b98d56'):
    """縁のほつれた紙。色と、透け具合"""
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    inside = np.minimum(np.minimum(x, w - 1 - x), np.minimum(y, h - 1 - y))
    n, m = mottle(h, w, cells * 5) - .5, mottle(h, w, cells * 1.4) - .5
    edge = inside - rough * (.55 + n * 1.6 + m * 1.1)
    t, fibre = mottle(h, w, 3)[..., None], mottle(h, w, 60, 3)[..., None]
    col = colour(base) * (1 - smooth(t, .42, .72) * .75) + colour(stain) * smooth(t, .42, .72) * .75
    col = col * (1 + (fibre - .5) * .05)
    for reach, power, ink in ((1.5, .55, burnt), (.18, .5, '8a5f33')):
        near = np.exp(-np.maximum(edge, 0) / (rough * reach))[..., None]
        col = col * (1 - near * power) + colour(ink) * near * power
    return col, smooth(edge, -1.0, 1.0)


def draw(size, fn, ss=3):
    im = Image.new('L', (size[0] * ss, size[1] * ss), 0)
    fn(ImageDraw.Draw(im), ss)
    return np.asarray(im.resize(size, Image.LANCZOS), np.float32) / 255


def star(cx, cy, r, inner=.13, turn=0):
    return [(cx + math.sin(turn + math.pi * k / 4) * (r if k % 2 == 0 else r * inner),
             cy - math.cos(turn + math.pi * k / 4) * (r if k % 2 == 0 else r * inner)) for k in range(8)]


def swirl(cx, cy, r, turns, start, n=60):
    return [(cx + math.cos(start + turns * math.tau * t) * r * (1 - t * .86),
             cy + math.sin(start + turns * math.tau * t) * r * (1 - t * .86)) for t in np.linspace(0, 1, n)]


def corner(dr, s, x, y, fx, fy, k):
    """かどの飾り：星と、葉のような渦"""
    place = lambda pts: [((x + fx * px * k) * s, (y + fy * py * k) * s) for px, py in pts]
    dr.polygon(place(star(0, 0, 26)), fill=255)
    for (ax, ay), flat in (((34, -4), True), ((-4, 34), False)):
        pts = []
        for t in np.linspace(0, 1, 40):
            u, w = t * 120, 15 * math.sin(t * math.pi * 1.5) * (1 - t * .5)
            pts.append((ax + u, ay + w) if flat else (ax + w, ay + u))
        dr.line(place(pts), fill=255, width=round(2.6 * s * k), joint='curve')
        ex, ey = pts[-1]
        curl = swirl(ex, ey - 9, 9, 1.1, math.pi / 2) if flat else swirl(ex - 9, ey, 9, 1.1, 0)
        dr.line(place(curl), fill=255, width=round(2.2 * s * k), joint='curve')


def frame(w, h, inset, k):
    def fn(dr, s):
        i, g = inset, 58 * k
        for off, thick in ((0, 2.4), (7 * k, 1.2)):
            j = i + off
            for a, b in (((i + g, j), (w - i - g, j)), ((i + g, h - j), (w - i - g, h - j)), ((j, i + g), (j, h - i - g)), ((w - j, i + g), (w - j, h - i - g))):
                dr.line([(a[0] * s, a[1] * s), (b[0] * s, b[1] * s)], fill=255, width=round(thick * s * k))
        for x, fx in ((i + 3 * k, 1), (w - i - 3 * k, -1)):
            for y, fy in ((i + 3 * k, 1), (h - i - 3 * k, -1)):
                corner(dr, s, x, y, fx, fy, k)
    return draw((w, h), fn)


def put(col, line, ink, power):
    return col * (1 - line[..., None] * power) + colour(ink) * line[..., None] * power


def save_sheet(name, col, a):
    grey(col).save(work / f'{name}.png')
    grey(a).save(work / f'{name}-a.png')


# 記事 12 本の島の場所。SkyAnalysis.tsx の PORTS と同じ並び
PORTS = [(185, 480), (704, 458), (1187, 492), (1706, 470), (1694, 753), (1205, 731), (678, 761), (189, 737), (195, 1016), (684, 994), (1207, 1020), (1692, 1004)]
MAP = (2200, 1300)


def chart(dr, s):
    """経緯の線・羅針盤・航路"""
    w, h = MAP
    for k in range(1, 12):
        dr.line([((w * k / 12 + 18 * math.sin(t * 3 + k * .3)) * s, (40 + (h - 80) * t) * s) for t in np.linspace(0, 1, 30)], fill=60, width=round(1.3 * s))
    for k in range(1, 7):
        dr.line([((40 + (w - 80) * t) * s, (h * k / 7 + 14 * math.sin(t * 4 + k)) * s) for t in np.linspace(0, 1, 40)], fill=60, width=round(1.3 * s))
    cx, cy, r = 1100, 745, 300
    for q, thick in ((1, 2.4), (.93, 1.2), (.60, 1.6), (.55, 1.0)):
        dr.ellipse([(cx - r * q) * s, (cy - r * q) * s, (cx + r * q) * s, (cy + r * q) * s], outline=90, width=round(thick * s))
    for k in range(72):
        a, q = math.tau * k / 72, .86 if k % 6 else .80
        dr.line([(cx + math.cos(a) * r * q) * s, (cy + math.sin(a) * r * q) * s, (cx + math.cos(a) * r * .93) * s, (cy + math.sin(a) * r * .93) * s], fill=80, width=round(1.4 * s))
    for turn, size, inner in ((math.pi / 4, r * .78, .20), (0, r * 1.12, .16)):
        p = star(cx, cy, size, inner, turn)
        for k in range(8):
            dr.polygon([(x * s, y * s) for x, y in (p[k], p[(k + 1) % 8], (cx, cy))], outline=90, fill=64 if k % 2 else 0, width=round(1.6 * s))
    # 航路は、題名にかからないよう、島から島へ、上へふくらんで渡る
    for (x0, y0), (x1, y1) in zip(PORTS, PORTS[1:]):
        mx, my = (x0 + x1) / 2, (y0 + y1) / 2
        bend = (mx, min(y0, y1) - 248) if abs(x1 - x0) > 200 else (mx - 150, my)
        pts = [np.array([(1 - t) ** 2 * x0 + 2 * (1 - t) * t * bend[0] + t * t * x1, (1 - t) ** 2 * y0 + 2 * (1 - t) * t * bend[1] + t * t * y1]) for t in np.linspace(.10, .90, 120)]
        d = np.concatenate(([0], np.cumsum([math.dist(p, q) for p, q in zip(pts, pts[1:])])))
        for k in range(int(d[-1] // 26)):
            i, j = np.searchsorted(d, (k * 26 + 4, k * 26 + 19))
            dr.line([tuple(p * s) for p in pts[i:max(i + 2, min(len(pts), j + 1))]], fill=250, width=round(3.6 * s))


def engraved(matte, light, area, w, flip):
    """雲を、古い地図の銅版画のような線にする"""
    t, b, l, r = area
    h = round((b - t) * w / (r - l))
    a, k = (np.asarray(Image.fromarray(v[t:b, l:r]).resize((w, h), Image.BICUBIC)) for v in (matte, light))
    a, k = blur(a, 2), blur(k, 3)
    if flip:
        a, k = a[:, ::-1], k[:, ::-1]
    line = np.zeros((h, w), np.float32)
    for v, level, power in ((a, .5, 1.0), (k * a, .45, .55), (k * a, .62, .45), (k * a, .80, .35)):
        line = np.maximum(line, np.clip(1.25 - np.abs(v - level) / (np.hypot(*np.gradient(v)) + 1e-4), 0, 1) * power)
    return line, a


def draw_papers():
    col, a = sheet(1200, 900, 15)
    save_sheet('paper', put(col, frame(1200, 900, 44, .9), 'a9803f', .62), a)
    # 乱数を、いまの地図を描いたときの続きまで進める（変えると、紙のしみの形が変わる）
    R.bit_generator.advance(459677)
    w, h = MAP
    col, a = sheet(w, h, 22, 9, 'f6e9cb', 'e8d2a0', 'a97c46')
    z = np.load(work / 'clouds.npz')
    matte, light = (z[k].astype(np.float32) / 255 for k in ('matte', 'light'))
    lines = np.zeros((h, w), np.float32)
    areas = [(740, 1110, 1390, 2280), (764, 1166, 2926, 3666), (884, 1204, 4846, 5490), (960, 1290, 6254, 7338), (20, 740, 1240, 2560)]
    for x, y, wide, k, flip in ((60, 60, 400, 0, 0), (1730, 50, 400, 1, 1), (980, 40, 330, 3, 0), (50, 1080, 440, 3, 1), (900, 1130, 380, 1, 0), (1700, 1090, 440, 0, 1), (1300, 560, 300, 2, 0), (420, 560, 280, 2, 1)):
        line, body = engraved(matte, light, areas[k], wide, flip)
        under = lines[y:y + line.shape[0], x:x + wide]
        line, body = line[:under.shape[0]], body[:under.shape[0]]
        lines[y:y + line.shape[0], x:x + wide] = np.maximum(under * (1 - body * .8), line)
    col = put(col, np.maximum(lines * .55, draw(MAP, chart, 2)), '8a5a2b', .62)
    save_sheet('map', put(col, frame(w, h, 60, 1.5), '8a5a2b', .6), a)


# ---- 3. 1 枚に並べて、サイトに置く絵にする ---------------------------------------------------------
def save(name, image, quality=84, **more):
    image.save(OUT / f'{name}.webp', quality=quality, method=6, **more)
    print(name, image.size, (OUT / f'{name}.webp').stat().st_size // 1024, 'KB')


def pack_clouds():
    """明るさと濃さを、別の絵に分けて並べる（4096×2048）。上の 2 段は、水平線の雲の列。下は、空に浮かぶ雲"""
    L, A = load('pano-l-p'), load('pano-a-p')
    light, shape = np.full((2048, 4096), 150, np.float32), np.zeros((2048, 4096), np.float32)

    # 上の端で切れている雲は、まるごと取りのぞく。1 周を 8160 画素にそろえ、左右 2 段に分けて入れる
    a, l = A[1176:1600], L[1176:1600]
    ids = label(np.concatenate([a, a[:, :600]], 1) > 50)
    for i in set(np.unique(ids[0])) - {0}:
        m = ids == i
        if np.nonzero(m)[0].max() < 300:
            drop = m[:, :WIDE].copy()
            drop[:, :600] |= m[:, WIDE:]
            a = a * (1 - np.minimum(1, blur(drop.astype(np.float32), 5) * 3))
    a = a * smooth(np.arange(a.shape[0], dtype=np.float32)[:, None], 0, 26)
    l = 112 + np.where(l > 112, l - 112, (l - 112) * .18)  # 雲のすき間の、暗い穴を目立たせない
    a, l = (np.asarray(Image.fromarray(v).resize((8160, 424), Image.LANCZOS)) for v in (a, l))
    for x0, y in ((0, 0), (4080, 430)):
        cols = np.arange(x0 - 8, x0 + 4088) % 8160
        light[y:y + 424], shape[y:y + 424] = l[:, cols], a[:, cols]

    def even(l, a):
        """縁の、暗く落ちた所は、すぐ内側の明るさで塗りなおす"""
        k = (a > 205).astype(np.float32) * (l > 70)
        near = blur(k, 9)
        fill, far = blur(l * k, 9) / np.maximum(near, 1e-3), blur(l * k, 60) / np.maximum(blur(k, 60), 1e-3)
        w = blur((smooth(a, 120, 235) * (l > 70)).astype(np.float32), 2)
        return l * w + np.where(near > .02, fill, far) * (1 - w)

    def place(name, area, x, y, w, fade=(6, 6, 6, 6)):
        t, b, le, r = area
        h, a = round((b - t) * w / (r - le)), A[t:b, le:r]
        l = even(L[t:b, le:r], a)
        # 枠の端で切れている、となりの雲は消す
        ids = label(a > 40)
        big = max(np.unique(ids)[1:], key=lambda i: (ids == i).sum())
        for i in set(np.unique(np.concatenate([ids[0], ids[-1], ids[:, 0], ids[:, -1]]))) - {0, big}:
            a = a * (1 - np.minimum(1, blur((ids == i).astype(np.float32), 4) * 3))
        yy, xx = np.arange(a.shape[0], dtype=np.float32)[:, None], np.arange(a.shape[1], dtype=np.float32)[None]
        for d, f in ((yy, fade[0]), (a.shape[0] - 1 - yy, fade[1]), (xx, fade[2]), (a.shape[1] - 1 - xx, fade[3])):
            a = a * smooth(d, 0, f)
        light[y:y + h, x:x + w] = np.asarray(Image.fromarray(l).resize((w, h), Image.LANCZOS))
        shape[y:y + h, x:x + w] = np.asarray(Image.fromarray(a).resize((w, h), Image.LANCZOS))
        print(name, [x, y, w, h])

    place('heap', (20, 740, 8, 2560), 0, 862, 1780, (40, 10, 30, 10))
    place('drift', (764, 1190, 2690, 3670), 1788, 862, 1180)
    place('long', (876, 1296, 6250, 7344), 2976, 862, 1094)
    place('fair', (740, 1110, 1380, 2290), 0, 1382, 1300)
    place('puff', (1070, 1296, 3690, 4140), 1308, 1382, 620)
    place('tuft', (986, 1194, 7864, 8176), 1936, 1382, 520)
    save('cloud-light', Image.fromarray(np.clip(light, 0, 255).astype(np.uint8)), 80)
    save('cloud-shape', Image.fromarray(np.clip(shape, 0, 255).astype(np.uint8)), 80)


def pack_things(name, size, items):
    """船と島を 1 枚に並べる。透ける所にも、すぐ内側の色を広げておく（縮めたとき、縁が黒くならない）"""
    im = Image.new('RGBA', size, (0, 0, 0, 0))
    for file, x, y, (left, right) in items:
        q = load(file, 'RGBA')
        xx = np.arange(q.shape[1], dtype=np.float32)[None]
        if left:
            q[..., 3] *= smooth(xx, 0, left)
        if right:
            q[..., 3] *= smooth(q.shape[1] - 1 - xx, 0, right)
        im.paste(Image.fromarray(q.astype(np.uint8)), (x, y))
        print(file, [x, y, q.shape[1], q.shape[0]])
    q = np.asarray(im).copy()
    k, rgb = (q[..., 3:] > 8).astype(np.float32), q[..., :3].astype(np.float32)
    q[..., :3] = np.where(k > 0, rgb, blur(rgb * k, 4) / np.maximum(blur(k, 4), 1e-3)).clip(0, 255).astype(np.uint8)
    save(name, Image.fromarray(q), 86, alpha_quality=90, exact=True)


def pack_props():
    # 旗の地は、白い文字が読める濃さまで落とす（金の縁は、そのまま）
    for k, dim in enumerate((.92, .92, .66, .80)):
        a = load(f'prop-flag{k}', 'RGBA')
        r, g, b = a[..., 0], a[..., 1], a[..., 2]
        trim = (g > 120) if k == 1 else (r > g * 1.02) & (g > b * 1.18) & (g > 120)
        a[..., :3] *= dim + (1 - dim) * trim.astype(np.float32)[..., None]
        save(f'flag-{k}', Image.fromarray(a.clip(0, 255).astype(np.uint8)), alpha_quality=88)
    for k in ('badge', 'quill', 'chest', 'tools', 'seal', 'pennant', 'sail', 'envelope', 'flap'):
        save(k, Image.open(work / f'prop-{k}.png').convert('RGBA'), alpha_quality=88)
    for k in ('paper', 'map'):
        a = Image.open(work / f'{k}-p.png').convert('RGB')
        a.putalpha(Image.open(work / f'{k}-a.png'))
        save(k, a, 82, alpha_quality=88)
    # 小さな絵：航路を進む船・地図の上の島・帆桁
    for name, file, w in (('ship-s', 'ship-hero', 160), ('yard', 'prop-yard', 1564), *((f'isle-{k}', f'isle-{k}', 220) for k in ('town', 'mill', 'ruin', 'rock'))):
        a = Image.open(work / f'{file}.png').convert('RGBA')
        save(name, a.resize((w, round(a.height * w / a.width)), Image.LANCZOS), 82, alpha_quality=88)


if step == 'cloud':
    cut_clouds(sys.argv[3])
elif step == 'paper':
    draw_papers()
elif step == 'pack':
    OUT.mkdir(parents=True, exist_ok=True)
    pack_clouds()
    pack_things('ships', (1760, 960), [('ship-hero', 4, 6, (0, 0)), ('ship-away', 1236, 6, (0, 0))])
    pack_things('isles', (1864, 1640), [('isle-town', 4, 4, (16, 20)), ('isle-mill', 1045, 4, (0, 0)), ('isle-ruin', 1045, 640, (14, 0)), ('isle-rock', 4, 966, (0, 0))])
    pack_props()
else:
    sys.exit(__doc__)
