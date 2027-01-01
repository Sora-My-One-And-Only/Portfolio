"""
P.T. の世界の、壁に白いペンキで書いた題名：細い字の、線の真ん中をたどって書き順の線に直し、標志の SORA と同じ、毛の多い平たい刷毛（second/paint/brush.py）で塗る。
使い方: python scripts/make-pt-titles.py <標志の second フォルダ> <細い字の絵>   → assets/worlds/pt/title-<章>-<言語>.webp、lib/pt/titles.json（大きさ）
細い字の絵：1 字 512 px の升に、大きさ 460 px・下の線 410 px で並べる。1 段めは Zen Kurenaido の日本語、2 段めは LXGW WenKai TC（300）の中国語、4 段めは Zen Kurenaido の英字。字の順は、下の ROWS
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(sys.argv[1]) / 'paint'))
from brush import F, Sheet, blur, sat, smooth  # noqa: E402

HERE = Path(__file__).resolve().parent; OUT = HERE.parent / 'src/assets/worlds/pt'; CELL = 512; EM = 460; BASE = 410
ROWS = {0: 'プロフィール主な作品ゲーム分析・研究連絡先', 1: '个人档案精选作品游戏分析研究联系方式', 3: 'ACDEFGIKLMNOPRSTWY'}
TITLES = {
    'about': dict(ja=['プロフィール'], zh=['个人档案'], en=['PROFILE']), 'works': dict(ja=['主な作品'], zh=['精选作品'], en=['SELECTED WORKS']),
    'analysis': dict(ja=['ゲーム分析・研究'], zh=['游戏分析研究'], en=['GAME ANALYSIS']), 'analysis2': dict(ja=['ゲーム分析', '研究'], zh=['游戏分析', '研究'], en=['GAME', 'ANALYSIS']), 'contact': dict(ja=['連絡先'], zh=['联系方式'], en=['CONTACT']),
}
WIDE = Image.open(sys.argv[2]).convert('L'); AROUND = [(-1, 0), (-1, 1), (0, 1), (1, 1), (1, 0), (1, -1), (0, -1), (-1, -1)]
K = 2.3   # 1 字の大きさを 100 としたときの、1 目もりの画素
KERN = {'LY': 26, 'TA': 24}   # 形のせいで間が空いて見え、「ANAL YSIS」「CONT ACT」と切れて読めてしまう組は、寄せる

def bone(a):
    """太い線を、真ん中の 1 画素だけに痩せさせる（Zhang-Suen）"""
    a = np.pad(a, 1).astype(np.uint8)
    while True:
        gone = 0
        for step in (0, 1):
            p = [np.roll(np.roll(a, -y, 0), -x, 1) for y, x in AROUND]; many = sum(p); turns = sum(((p[i] == 0) & (p[(i + 1) % 8] == 1)).astype(int) for i in range(8))
            c = (a == 1) & (many >= 2) & (many <= 6) & (turns == 1) & ((p[0] * p[2] * p[4] == 0) & (p[2] * p[4] * p[6] == 0) if step == 0 else (p[0] * p[2] * p[6] == 0) & (p[0] * p[4] * p[6] == 0)); gone += int(c.sum()); a[c] = 0
        if not gone: break
    # ななめの線の、階段の角を落として、どこも 1 画素の幅にする
    for y, x in np.argwhere(a):
        n, ne, e, se, s, sw, w, nw = [a[y + j, x + i] for j, i in AROUND]
        if (n and ((e and not ne and not sw and (not w or not s)) or (w and not nw and not se and (not e or not s)))) or (s and ((e and not se and not nw and (not w or not n)) or (w and not sw and not ne and (not e or not n)))): a[y, x] = 0
    return a[1:-1, 1:-1]

def near(p, bag): return [(p[0] + y, p[1] + x) for y, x in AROUND if (p[0] + y, p[1] + x) in bag]
def paths(a):
    """線の集まりを、まっすぐ続くものどうしつないで、1 画ずつの道にする"""
    dots = set(map(tuple, np.argwhere(bone(a)))); ways = lambda p: (lambda r: sum(not r[i] and r[(i + 1) % 8] for i in range(8)))([(p[0] + y, p[1] + x) in dots for y, x in AROUND]); joints = {p for p in dots if ways(p) >= 3 or len(near(p, dots)) >= 4}; knots, seen = [], set()
    for p in joints:
        if p in seen: continue
        heap, one = [p], []; seen.add(p)
        while heap:
            q = heap.pop(); one.append(q)
            for r in ((q[0] + y, q[1] + x) for y in range(-6, 7) for x in range(-6, 7)):
                if r in joints and r not in seen: seen.add(r); heap.append(r)
        knots.append(np.mean(one, 0))
    rest, lines = dots - joints, []
    while rest:
        ends = [p for p in rest if len(near(p, rest)) <= 1]; p = min(ends or rest); line = [p]; rest.discard(p)
        while True:
            to = near(line[-1], rest)
            if not to: break
            q = min(to, key=lambda t: abs(t[0] - line[-1][0]) + abs(t[1] - line[-1][1])); line.append(q); rest.discard(q)
        pts = np.array(line, float); tie = [None, None]
        for k, end in enumerate((pts[0], pts[-1])):
            if knots: d = [np.hypot(*(end - n)) for n in knots]; i = int(np.argmin(d)); tie[k] = i if d[i] < 8 else None
        if tie[0] is not None: pts = np.vstack([knots[tie[0]], pts])
        if tie[1] is not None: pts = np.vstack([pts, knots[tie[1]]])
        far = np.hypot(*np.diff(pts, axis=0).T).sum() if len(pts) > 1 else 0
        if (far < 20 and (tie[0] is None) != (tie[1] is None)) or (far < 14 and tie[0] is not None and tie[0] == tie[1]) or (len(line) < 4 and knots and min(np.hypot(*(np.mean(line, 0) - n)) for n in knots) < 16): continue   # 線の端の、ひげ
        lines.append([pts, tie])
    # 交わる所で、いちばんまっすぐ続く 2 本を、1 本の画にする
    lead = lambda pts, k: (lambda q: q / max(1e-6, np.hypot(*q)))((pts[min(len(pts) - 1, 24)] - pts[0]) if k == 0 else (pts[-min(len(pts), 25)] - pts[-1]))
    for i in range(len(knots)):
        while True:
            arms = [(n, k) for n, (_, tie) in enumerate(lines) for k in (0, 1) if tie[k] == i]; best = (np.cos(np.radians(142)), None)
            for x in range(len(arms)):
                for y in range(x + 1, len(arms)):
                    (m, a_), (n, b_) = arms[x], arms[y]
                    if m == n: continue
                    c = float(np.dot(lead(lines[m][0], a_), lead(lines[n][0], b_)))
                    if c < best[0]: best = (c, ((m, a_), (n, b_)))
            if not best[1]: break
            (m, a_), (n, b_) = best[1]; A, tA = lines[m]; B, tB = lines[n]; A, tA = (A[::-1], tA[::-1]) if a_ == 0 else (A, tA); B, tB = (B[::-1], tB[::-1]) if b_ == 1 else (B, tB)
            lines = [one for j, one in enumerate(lines) if j not in (m, n)] + [[np.vstack([A, B[1:]]), [tA[0], tB[1]]]]
    out = []
    for pts, _ in lines:
        # 等間隔に取りなおして、角で分ける
        s = np.r_[0, np.cumsum(np.hypot(*np.diff(pts, axis=0).T))] if len(pts) > 1 else np.zeros(1)
        if s[-1] < 6: y, x = pts.mean(0); out.append(np.array([[y - 9, x - 20], [y, x], [y + 10, x + 20]])); continue
        q = np.stack([np.interp(np.arange(0, s[-1], 2), s, pts[:, k]) for k in (0, 1)], 1); w = 5; cut = [0]
        for i in range(w, len(q) - w):
            u, v = q[i] - q[i - w], q[i + w] - q[i]; bend = np.degrees(np.arccos(np.clip(np.dot(u, v) / max(1e-6, np.hypot(*u) * np.hypot(*v)), -1, 1)))
            if bend > 60 and i - cut[-1] > 10 and len(q) - i > 10: cut.append(min(i + 3, len(q) - 1))
        for a_, b_ in zip(cut, cut[1:] + [len(q)]):
            one = q[a_:b_]
            if len(one) > 6: out.append(one)
    for i, one in enumerate(out):
        d = one[-1] - one[0]
        if (d[1] < 0 if abs(d[1]) > abs(d[0]) * 1.25 else d[0] < 0): out[i] = one[::-1]
    return sorted(out, key=lambda one: one[0][0] + 0.35 * one[0][1])

LIB = {}
for row, text in ROWS.items():
    for i, ch in enumerate(text):
        if ch in LIB and row != 3: continue
        a = np.asarray(WIDE.crop((i * CELL, row * CELL, (i + 1) * CELL, (row + 1) * CELL))) > 110; a[:, :10] = False   # 左隣の字の、はみ出した分（プの丸）
        ys, xs = np.nonzero(a); lines = [(one[:, ::-1] - [xs.min(), BASE]) * 100 / EM for one in paths(a)]; LIB[(row == 1, ch)] = (lines, (xs.max() - xs.min()) * 100 / EM)
del LIB[(True, '研')]   # 2 段めは台湾の書体で、「研」が旧い形（硏）になる。簡体字と同じ形の、1 段めのものを使う

def write(rows, lang, seed):
    rng = np.random.default_rng(seed); latin = lang == 'en'; put, top = [], 0.0; wide = 0
    for text in rows:
        x = 0.0
        for n, ch in enumerate(text):
            if ch == ' ': x += 40; continue
            lines, ink = LIB[(lang == 'zh', ch)] if (lang == 'zh', ch) in LIB else LIB[(False, ch)]; tilt, size, dy = np.radians(rng.normal(0, 1.5)), 1 + rng.normal(0, .022), rng.normal(0, 1.6)
            step = ink + 17 if latin else .42 * 100 + .58 * (ink + 15); left = x + (0 if latin else (step - ink) / 2); heavy = 6.1 if latin else float(np.clip(5.9 - .13 * len(lines), 3.5, 5.6)); rot = np.array([[np.cos(tilt), -np.sin(tilt)], [np.sin(tilt), np.cos(tilt)]])
            for one in lines:
                far = np.hypot(*np.diff(one, axis=0).T).sum(); many = max(3 if np.hypot(*(one[-1] - one[0])) >= 4 else 12, int(far / 7)); s = np.r_[0, np.cumsum(np.hypot(*np.diff(one, axis=0).T))]; q = np.stack([np.interp(np.linspace(0, s[-1], many), s, one[:, k]) for k in (0, 1)], 1); mid = np.array([ink / 2, -36.0]); q = (q - mid) @ rot.T * size + mid + [left, top + dy] + rng.normal(0, .5, 2)
                t = np.linspace(0, 1, many); down = q[-1][1] - q[0][1] > abs(q[-1][0] - q[0][0]) * .8; free = down and q[-1][1] > top - 14; ring = np.hypot(*(one[-1] - one[0])) < 4 and far > 12; w = (min(heavy, far / 6.283 * .46) if ring else heavy) * (.80 + .26 * np.sin(np.pi * np.clip(t * 1.15 + .12, 0, 1)) + rng.normal(0, .02))
                if free and far > 40 and not ring: # 下へ抜ける画は、標志の字のように、細く長い尾を引く
                    d = q[-1] - q[-2]; d = d / max(1e-6, np.hypot(*d)); tail = (15 if latin else 7) * rng.uniform(.6, 1.2); q = np.vstack([q, q[-1] + d * tail * .55, q[-1] + d * tail]); w = np.r_[w * np.where(t > .7, 1 - (t - .7) * .55, 1), heavy * .46, heavy * .16]
                full = np.column_stack([q, w])
                if ring: half = many // 2; put += [(full[:half + 2], 12, False, False), (np.vstack([full[half - 1:], full[:2]]), 12, False, False)]   # 小さな丸は、標志の O と同じに、左右の 2 筆で
                else: put.append((full, far, free, down))
            x += step - KERN.get(text[n:n + 2], 0)
        wide = max(wide, x); top += 104 if not latin else 100
    left, high, low = 12, 92, top - (104 if not latin else 100) + 62; shift = np.array([left, high]); W, H = wide + left * 2, high + low; sh = Sheet(800 * K, W, H); wet = []
    for i, (p, far, free, down) in enumerate(put):
        p = p.copy(); p[:, :2] += shift; long = far > 45; was = (sh.a.copy(), sh.h.copy()); thirsty = rng.uniform(.30, .62) if long else rng.uniform(.14, .32)
        sh.put(p, i / len(put), (i + 1) / len(put), seed=seed + 3.7 * i, dry=thirsty, run=rng.uniform(.42, .62), rough=.62, hair=1.0, load=.16, **(dict(fray=(2.0, 5 if long else 2.4), slant=(rng.uniform(-2, 2), rng.uniform(-1.5, 1.5))) if far > 13 else dict(fray=(.4, .8))))
        if far <= 13:   # 短い筆の先が、離れた所にも付くので、まわりだけを残す
            c = p[:, :2].mean(0); out = np.hypot(sh.X - c[0], sh.Y - c[1]) > np.hypot(*(p[:, :2] - c).T).max() + p[:, 2].max() * 1.5; sh.a, sh.h = [np.where(out, a, b) for a, b in zip(was, (sh.a, sh.h))]
        if long or free: k = rng.uniform(.25, .75) if not down else .9; j = int(k * (len(p) - 1)); wet.append((p[j][0], p[j][1] + p[j][2] * .6))
    # 濡れたペンキが、少しだけ垂れる
    rng.shuffle(wet); runs = []
    for x, y in wet:
        if len(runs) >= max(3, len(''.join(rows)) * .62): break
        if all(abs(x - r[0]) > 22 for r in runs): runs.append((x, y, rng.choice([10, 16, 25, 38], p=[.3, .34, .24, .12]) * rng.uniform(.8, 1.2), rng.uniform(.75, 1.15)))
    for x, y, long, r in runs:
        y -= 1.5; d = np.hypot(sh.X - x - .35 * np.sin(sh.Y * .21 + x), np.maximum(np.maximum(y - sh.Y, sh.Y - y - long), 0)) - r * (.74 + .62 * smooth(y + long * .5, y + long, sh.Y)); c = smooth(.4, -.4, d).astype(F); sh.h = np.maximum(sh.h, c * 1.1); sh.a = np.maximum(sh.a, c)
    a = sat(sh.a); soft = blur(a, 1.6); rim = sat((a - soft) * 1.5); h = (.42 + .62 * sh.h + .5 * rim) * a; gx, gy = [np.gradient(blur(h, .9), axis=k) * 1.75 for k in (1, 0)]; light = sat(.86 - .8 * gx - 1.0 * gy)
    rgb = np.stack([light * .955, light * .915, light * .82], -1); ys, xs = np.nonzero(a > .03); y0, y1, x0, x1 = max(0, ys.min() - 3), min(a.shape[0], ys.max() + 4), max(0, xs.min() - 3), min(a.shape[1], xs.max() + 4); full = np.dstack([rgb, a])[y0:y1, x0:x1]
    # 上の余り（字の上の端から）と、下の余り（いちばん下の線から）
    return Image.fromarray((sat(full) * 255 + .5).astype(np.uint8), 'RGBA'), [int(x1 - x0), int(y1 - y0), round(float(high - 78 - y0 / K), 1), round(float(y1 / K - (H - 62) - 4), 1)]

SEEDS = {('works', 'ja'): 627}   # 長く垂れたしずくが、すぐ下の前置きの字に届いてしまう題名は、別の垂れ方を選ぶ
sizes, sheet = {}, []
for i, (name, words) in enumerate(TITLES.items()):
    for j, (lang, rows) in enumerate(words.items()):
        im, size = write(rows, lang, SEEDS.get((name, lang), 20 + i * 7 + j * 3)); im.save(OUT / f'title-{name}-{lang}.webp', quality=84, method=6, alpha_quality=92); sizes.setdefault(name, {})[lang] = size; sheet.append(im); print(name, lang, size, (OUT / f'title-{name}-{lang}.webp').stat().st_size)
(HERE.parent / 'src/lib/pt/titles.json').write_text(json.dumps(sizes), encoding='utf-8', newline='\n')
if len(sys.argv) > 3:
    W = 1500; x = y = high = 0; to = Image.new('RGB', (W, 2400), (74, 64, 38))
    for im in sheet:
        one = im.resize((im.width * 45 // 100, im.height * 45 // 100), Image.LANCZOS)
        if x + one.width > W: x, y, high = 0, y + high + 12, 0
        to.paste(one, (x, y), one); x += one.width + 30; high = max(high, one.height)
    to.crop((0, 0, W, y + high + 10)).save(sys.argv[3])
