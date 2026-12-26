"""
だじゃれの本を読む縫いぐるみ（last_reader.py）の、塗り方。長い毛・布・糸・ボタン・きのこを、画素ごとの場所から塗り分ける。
毛と布の絵は、GPT に描かせたくり返しの絵（色と高さの 1 組）を、縫いぐるみの大きさに合わせて貼る。
"""
from pathlib import Path

import numpy as np

from paintwork import hue, mix, noise, tile, wrap
from sculpt import ease

# 部品の種類。点に持たせる番号は、この並びの順
PARTS = ['fur', 'dark', 'pale', 'button', 'bow', 'shelf', 'nose']
ART = Path(__file__).parents[2] / '.aistudio/work/motion/themes/second/paint/gpt'
# 足の裏の、丸い当て布の真ん中（左）
SOLE = np.array([0.084, -0.170, 0.046], np.float32)


def art(name):
    return tile(ART / name / 't-base.png'), tile(ART / name / 't-data.png', False)


def cloth(at, up, wide, pair):
    base, data = pair
    return wrap(base, at, up, wide), wrap(data, at, up, wide)[:, 0]


def dirt(at, up, shade):
    """汚れ：くぼみ・足もと・手先ほど濃く、まだらに付く"""
    low = 0.55 * ease(0.055, 0.0, at[:, 2]) * (at[:, 0] < 0.6)
    return np.clip((1 - shade) * 0.75 + low + 0.30 * ease(-0.05, 0.55, noise(at, 26, 4, 1.0)) + 0.25 * ease(0.1, 0.6, noise(at, 90, 3, 2.0)) - 0.12, 0, 1)


def fur(at, up, shade, sets):
    """くたびれて、束になった毛。よくこすれる所（鼻すじ・手先・耳の先）は、毛が抜けて、下の布が見える"""
    colour, high = cloth(at, up, 0.088, sets['fur-plush'])
    knit, weave = cloth(at, up, 0.020, sets['cloth-knit'])
    grey = colour.mean(1, keepdims=True)
    colour = (grey * 0.72 + 0.20) * np.array([1.02, 0.945, 0.82], np.float32)
    colour *= 0.94 + 0.10 * noise(at, 15, 3, 4.0)[:, None]
    bald = ease(0.24, 0.52, noise(at, 34, 4, 7.0) + 0.35 * noise(at, 160, 2, 8.0)) * 0.9
    colour = mix(colour, knit * np.array([0.98, 0.86, 0.68], np.float32) * 0.92, bald)
    height = mix(high * 0.0042, weave * 0.0006 + 0.0002, bald)
    # 頭の真ん中と、おなかの縫い目
    seam = np.exp(-(at[:, 0] / 0.0017) ** 2) * (at[:, 0] < 0.6)
    height = height - 0.0022 * seam
    colour = mix(colour, colour * 0.55, seam * 0.8)
    colour = mix(colour, np.array([0.34, 0.265, 0.185], np.float32), dirt(at, up, shade) * 0.62)
    return colour, np.full(len(at), 0.95, np.float32), height, high * (1 - bald)


def patches(at, up, shade, sets, held):
    """毛の上に縫い付けた布：足の裏の当て布と、耳の内側"""
    colour, rough, height, long_ = held
    weave, high = cloth(at, up, 0.034, sets['cloth-canvas'])
    side = np.abs(at[:, 0])
    away = np.hypot(side - SOLE[0], at[:, 2] - SOLE[2])
    turn = np.arctan2(at[:, 2] - SOLE[2], side - SOLE[0])
    sole = (up[:, 1] < -0.35) & (at[:, 1] < -0.145) & (side < 0.2)
    x, y, z = at[:, 0] - 1.0, at[:, 1], at[:, 2]
    half = np.interp(z, [0.03, 0.045, 0.085, 0.120, 0.150, 0.166, 0.170], [0.002, 0.0165, 0.0225, 0.0235, 0.0180, 0.0070, 0.0])
    inner = (at[:, 0] > 0.7) & (up[:, 0] > 0.2)
    for where, gap, along, tint in ((sole, 0.0235 - away, turn * 0.0235, hue('#8d7a5c')), (inner, half - np.abs(y), z, hue('#b9826f'))):
        k = where * ease(-0.0004, 0.0006, gap)
        cover = weave * tint / 0.66 * (0.92 + 0.12 * noise(at, 40, 3, 9.0)[:, None])
        cover = mix(cover, np.array([0.30, 0.235, 0.165], np.float32), dirt(at, up, shade) * 0.55)
        colour = mix(colour, cover, k)
        height = mix(height, high * 0.0007 + 0.0012, k)
        long_ = long_ * (1 - where * ease(-0.0020, 0.0, gap))
        # 縁を、ひと針ずつかがった糸
        stitch = where * np.exp(-((gap - 0.0004) / 0.0022) ** 4) * ease(0.35, 0.55, np.abs(((along / 0.0058) % 1) - 0.5) * 2)
        colour = mix(colour, hue('#3b2c22') * (0.9 + 0.3 * noise(at, 700, 2, 3.0)[:, None]), stitch)
        height = height + 0.0011 * stitch
    return colour, rough, height, long_


def yarn(at, up, shade, u, tone):
    """より合わせた糸"""
    twist = np.sin((at @ np.array([1.0, 0.6, 1.3], np.float32)) * 5200)
    colour = tone * (0.86 + 0.16 * twist[:, None]) * (0.62 + 0.38 * shade[:, None])
    return colour, np.full(len(at), 0.86, np.float32), 0.0002 * twist


def button(at, up, shade, u):
    """傷だらけの、こげ茶のボタン。縁は、こすれて色がぬけている"""
    worn = ease(0.70, 0.90, u) * ease(0.99, 0.93, u) * ease(-0.2, 0.4, noise(at, 260, 3, 5.0))
    colour = mix(hue('#2a1b14') * (0.85 + 0.25 * noise(at, 120, 3, 6.0)[:, None]), hue('#8a6748'), worn * 0.7)
    colour = colour * (0.55 + 0.45 * ease(0.2, 0.9, shade)[:, None])
    scratch = ease(0.45, 0.62, noise(at * np.array([1, 1, 0.15], np.float32), 900, 2, 2.0))
    return mix(colour, hue('#7c6350'), scratch * 0.35), 0.24 + 0.28 * worn + 0.25 * scratch, -0.00012 * scratch


def bow(at, up, shade, sets):
    """色あせた、青緑の綿のリボン"""
    weave, high = cloth(at, up, 0.026, sets['cloth-canvas'])
    colour = weave * hue('#5f8079') / 0.66 * (0.90 + 0.16 * noise(at, 50, 4, 3.0)[:, None])
    colour = mix(colour, np.array([0.25, 0.215, 0.165], np.float32), np.clip((1 - shade) * 1.1 + 0.25 * ease(0, 0.5, noise(at, 60, 3, 6.0)), 0, 0.85))
    return colour, np.full(len(at), 0.9, np.float32), high * 0.0005


def shelf(at, up, shade, u, v):
    """棚のようなきのこ：付け根は暗いだいだい、縁へ向かって、明るい輪が重なる。裏は、細かい穴のあいた、淡い色"""
    wave = u + 0.035 * noise(at, 150, 3, 4.0)
    bands = 0.5 + 0.5 * np.sin(wave * 30)
    top = mix(hue('#6b2408'), hue('#d9661a'), ease(0.05, 0.70, wave))
    top = mix(top, top * 0.62, bands * 0.55 * ease(1.0, 0.8, wave))
    top = mix(top, hue('#f6c887'), ease(0.88, 0.99, wave))
    under = mix(hue('#d9b487'), hue('#a87a50'), ease(0.1, 0.5, noise(at, 420, 2, 2.0)))
    colour = mix(under, top, ease(0.3, 0.7, v)) * (0.55 + 0.45 * shade[:, None]) * (0.93 + 0.12 * noise(at, 300, 3, 9.0)[:, None])
    return colour, 0.62 + 0.2 * bands, 0.0003 * bands * ease(0.3, 0.7, v) + 0.0001 * noise(at, 900, 2, 1.0)


def paint(m, strength=1.0):
    """maps の結果から、色・荒さ・高さ（m）・毛の長さ（0〜1）の絵を作る"""
    seen, size = m['seen'], m['seen'].shape
    at, up, shade, tag = m['at'][seen], m['up'][seen], m['shade'][seen], m['tag'][seen]
    up = up / np.maximum(np.linalg.norm(up, axis=1, keepdims=True), 1e-6)
    kind, u, v = np.rint(tag[:, 0] * 16).astype(int), tag[:, 1], tag[:, 2]
    sets = {name: art(name) for name in ('fur-plush', 'cloth-knit', 'cloth-canvas')}
    out = [np.empty((len(at), 3), np.float32), np.empty(len(at), np.float32), np.empty(len(at), np.float32), np.zeros(len(at), np.float32)]
    ways = {
        'fur': lambda k: patches(at[k], up[k], shade[k], sets, fur(at[k], up[k], shade[k], sets)),
        'dark': lambda k: yarn(at[k], up[k], shade[k], u[k], hue('#2c1d16')),
        'pale': lambda k: yarn(at[k], up[k], shade[k], u[k], hue('#d8c9a8')),
        'nose': lambda k: yarn(at[k], up[k], shade[k], u[k], hue('#7a4038')),
        'button': lambda k: button(at[k], up[k], shade[k], u[k]),
        'bow': lambda k: bow(at[k], up[k], shade[k], sets),
        'shelf': lambda k: shelf(at[k], up[k], shade[k], u[k], v[k]),
    }
    for n, name in enumerate(PARTS):
        k = kind == n
        if k.any():
            for whole, some in zip(out, ways[name](k)):
                whole[k] = some
    grounds = (0.4, 0.9, 0.0, 0.0)
    done = [np.full((*size, 3) if i == 0 else size, ground, np.float32) for i, ground in enumerate(grounds)]
    for full, some in zip(done, out):
        full[seen] = some
    done[2] *= strength
    return done
