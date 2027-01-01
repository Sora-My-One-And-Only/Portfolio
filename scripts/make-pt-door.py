"""
P.T. の世界の、うさぎの頭の形の両開きの戸：標志（.aistudio/work/motion/themes/second/paint/pt_*.py）が作った、高さ・色・粗さから、
サイトの場面で使う形（glb）と、絵 2 枚（色、向きと粗さ）を作る。
使い方: python scripts/make-pt-door.py <標志の second フォルダ>   → assets/worlds/pt/door-{base,mat}.webp、lib/stage/pt/door.json（戸口の輪郭）、<素材の置き場所>/own/pt-door.glb（あとは node scripts/pack-models.mjs pt）
"""
import json, os, struct, sys
from pathlib import Path
import numpy as np
from PIL import Image

SECOND = Path(sys.argv[1]); sys.path.insert(0, str(SECOND / 'paint'))
from pt_shape import FLOOR, outline  # noqa: E402

HERE = Path(__file__).resolve().parent; ART = HERE.parent / 'src/assets/worlds/pt'; HOME = Path(os.environ.get('SCENE_ASSETS', 'D:/Blender-Studies/Portfolio-assets')) / 'own'
MM = 0.0061  # 標志の 1 目もりの長さ（m）。枠の幅が、廊下の幅に収まる
X0, Y0, WIDE, HIGH = 222.0, 14.0, 356.4, 456.3
got = {k: dict(np.load(SECOND / f'art/tmp/pt/c_{k}.npz')) for k in ('case', 'leafL', 'leafR')}
case, G = got['case'], 0.3
h, w = case['H'].shape

def spread(a, m, n=40):
    """絵のない所へ、まわりの色をのばす（縮めたとき、縁が黒くにじまないように）"""
    a, m = a.copy(), m.copy()
    for _ in range(n):
        if m.all(): break
        s, k = np.zeros_like(a), np.zeros(m.shape)
        for ax, d in ((0, 1), (0, -1), (1, 1), (1, -1)):
            r = np.roll(m, d, ax); s += np.roll(a, d, ax) * (r[..., None] if a.ndim == 3 else r); k += r
        new = ~m & (k > 0); a[new] = (s / np.maximum(k, 1)[..., None] if a.ndim == 3 else s / np.maximum(k, 1))[new]; m |= new
    return a

def slopes(H, m):
    H = spread(H, m); gy, gx = np.gradient(H, G); return gx, gy
layers = {}
for name, one in got.items():
    m = one['mask'] > .5; gx, gy = slopes(one['H'], m); layers[name] = dict(m=m, col=spread(one['col'], m), rgh=spread(one['rgh'], m), H=spread(one['H'], m), gx=gx, gy=gy)
# 1 枚の絵に、閉じた戸と枠を、そのままの場所で重ねる
col, rgh, gx, gy, full = np.full((h, w, 3), .01), np.full((h, w), .8), np.zeros((h, w)), np.zeros((h, w)), np.zeros((h, w), bool)
mid = round((400 - X0) / G); top = round((44 - Y0) / G)
for name, flip in (('leafL', True), ('leafR', False)):
    a = layers[name]; n = min(a['m'].shape[1], w - mid, mid); rows = min(a['m'].shape[0], h - top); s = slice(top, top + rows)
    for to, key, sign in ((col, 'col', 1), (rgh, 'rgh', 1), (gx, 'gx', -1 if flip else 1), (gy, 'gy', 1)):
        part = a[key][:rows, :n]; to[s, mid - n:mid] = part[:, ::-1] * sign if flip else to[s, mid - n:mid]
        if not flip: to[s, mid:mid + n] = part
    part = a['m'][:rows, :n]; full[s, mid - n:mid] |= part[:, ::-1] if flip else False
    if not flip: full[s, mid:mid + n] |= part
a = layers['case']; m = a['m']
for to, key in ((col, 'col'), (rgh, 'rgh'), (gx, 'gx'), (gy, 'gy')): to[m] = a[key][m]
full |= m; col, rgh = spread(col, full), spread(rgh, full)
flat = np.sqrt(1 + gx ** 2 + gy ** 2); nx, ny = -gx / flat, gy / flat  # y は上向き
srgb = np.where(col <= .0031308, col * 12.92, 1.055 * np.clip(col, 0, 1) ** (1 / 2.4) - .055)
ART.mkdir(parents=True, exist_ok=True)
def save(a, name, q, wide=1024):
    im = Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)); im = im.resize((wide, round(im.height * wide / im.width)), Image.LANCZOS); im.save(ART / name, quality=q, method=6, use_sharp_yuv=True); print(name, im.size, (ART / name).stat().st_size // 1024, 'kB')
save(srgb, 'door-base.webp', 88); save(np.stack([nx * .5 + .5, ny * .5 + .5, rgh], -1), 'door-mat.webp', 90)

# ---- 形。x は右、y は上（床が 0）、z は手前。uv は、上の絵の中の場所 ----
parts = {}
def look_up(H, x, y, x0, y0):
    i, j = np.clip((x - x0) / G, 0, H.shape[1] - 1.001), np.clip((y - y0) / G, 0, H.shape[0] - 1.001); a, b = i.astype(int), j.astype(int); f, g = i - a, j - b
    return (H[b, a] * (1 - f) + H[b, a + 1] * f) * (1 - g) + (H[b + 1, a] * (1 - f) + H[b + 1, a + 1] * f) * g
def add(name, x, y, z, faces, flip=False):
    pos = np.stack([(x - 400) * MM, (FLOOR - y) * MM, z * MM], -1).astype(np.float32); uv = np.stack([(x - X0) / WIDE, (y - Y0) / HIGH], -1).astype(np.float32); f = np.asarray(faces, np.uint32); f = f[:, ::-1] if flip else f
    parts.setdefault(name, []).append((pos, uv, f))
def quads(rows, cols):
    i = np.arange((rows - 1) * cols).reshape(rows - 1, cols)[:, :-1].ravel(); return np.concatenate([np.stack([i, i + cols, i + 1], 1), np.stack([i + 1, i + cols, i + cols + 1], 1)])

P = outline(1.5); k = int(np.argmax(P[:, 1] * 10 - P[:, 0])); P = np.vstack([P[k:], P[:k]]); P = P[P[:, 1] < FLOOR - .15]
s = np.r_[0, np.cumsum(np.hypot(*np.diff(P, axis=0).T))]; n = 300; t = np.linspace(0, s[-1], n); P = np.stack([np.interp(t, s, P[:, 0]), np.interp(t, s, P[:, 1])], 1); P[[0, -1], 1] = FLOOR
T = np.gradient(P, axis=0); N = np.stack([T[:, 1], -T[:, 0]], 1); N /= np.hypot(*N.T)[:, None] + 1e-9
inside = np.sign(np.sum((P - (400, 330)) * N, 1).mean()); N *= inside; N[[0, -1]] = np.sign(P[[0, -1], 0:1] - 400) * (1, 0)
M = layers['case']['m']
at = lambda q: M[np.clip(((q[:, 1] - Y0) / G).astype(int), 0, h - 1), np.clip(((q[:, 0] - X0) / G).astype(int), 0, w - 1)]
reach = np.zeros(n); alive = np.ones(n, bool)
for d in np.arange(1.0, 34, .5): on = at(P + N * d); alive &= on; reach[alive] = d
reach = np.clip(reach, 6, 34); print('casing width', reach.min(), np.median(reach), reach.max())
rows = np.r_[np.linspace(0, 1, 15)]; X = P[None, :, 0] + N[None, :, 0] * (reach * rows[:, None]); Y = np.minimum(P[None, :, 1] + N[None, :, 1] * (reach * rows[:, None]), FLOOR); Z = look_up(layers['case']['H'], X, Y, X0, Y0); Z[-1] = -1.0; Z = np.maximum(Z, -1)
add('case', X.ravel(), Y.ravel(), Z.ravel(), quads(len(rows), n), inside > 0)
DEEP = 38.0  # 壁の厚み。戸は、ここに付いている
for deep0, deep1 in ((0.0, DEEP),): X = np.repeat(P[None, :, 0], 2, 0); Y = np.repeat(P[None, :, 1], 2, 0); Z = np.repeat(np.array([[Z[0].mean() * 0 + deep0], [-deep1]]), n, 1); Z[0] = look_up(layers['case']['H'], P[:, 0], P[:, 1], X0, Y0); add('jamb', X.ravel(), Y.ravel(), Z.ravel(), quads(2, n), inside < 0)

# 戸板：高さごとに、内と外の縁の間を分ける
for name, side in (('leafL', -1), ('leafR', 1)):
    H = layers[name]['H']; right = P[P[:, 0] >= 400 - 1e-6]; ys = [46.5]
    while ys[-1] < FLOOR: y = ys[-1]; ys.append(min(FLOOR, y + (1.2 if y < 56 or 196 < y < 214 else 3.4)))
    ys = np.array(ys); lo, hi = [], []
    for y in ys:
        a, b = right[:-1], right[1:]; c = (a[:, 1] - y) * (b[:, 1] - y) <= 0; q = a[c, 0] + (b[c, 0] - a[c, 0]) * np.clip((y - a[c, 1]) / (b[c, 1] - a[c, 1] + 1e-9), 0, 1); q = np.sort(q)
        hi.append(q[-1] if len(q) else 474); lo.append(q[0] if len(q) > 1 and y < 214 else 400.0)
    lo, hi = np.array(lo), np.maximum(np.array(hi), np.array(lo) + .01); f = np.linspace(0, 1, 44)
    X = lo[:, None] + (hi - lo)[:, None] * f; Y = np.repeat(ys[:, None], len(f), 1); Z = look_up(H, X, Y, 400.0, 44.0)
    keep = quads(len(ys), len(f)); cx, cy = X.ravel()[keep].mean(1), Y.ravel()[keep].mean(1); keep = keep[np.hypot(cx - 467, cy - 304) > 37.5]
    X = 400 + (X - 400) * side; add(name, X.ravel(), Y.ravel(), Z.ravel(), keep, side < 0)

def glb(path):
    blob, views, acc, meshes, nodes = b'', [], [], [], []
    def put(a, kind, target, **o):
        nonlocal blob
        blob += b'\0' * (-len(blob) % 4); views.append(dict(buffer=0, byteOffset=len(blob), byteLength=a.nbytes, target=target)); blob += a.tobytes(); acc.append(dict(bufferView=len(views) - 1, componentType=5125 if a.dtype == np.uint32 else 5126, count=a.size if kind == 'SCALAR' else len(a), type=kind, **o)); return len(acc) - 1
    for name, list_ in parts.items():
        base, pos, uv, tri = 0, [], [], []
        for p, u, f in list_: pos.append(p); uv.append(u); tri.append(f + base); base += len(p)
        pos, uv, tri = np.concatenate(pos), np.concatenate(uv), np.concatenate(tri).astype(np.uint32); nor = np.zeros_like(pos); a, b, c = pos[tri[:, 0]], pos[tri[:, 1]], pos[tri[:, 2]]; fn = np.cross(b - a, c - a)
        for i in range(3): np.add.at(nor, tri[:, i], fn)
        nor /= np.linalg.norm(nor, axis=1)[:, None] + 1e-12; inward = float((nor[:, :2] * (np.array([0, 1.2]) - pos[:, :2])).sum(1).mean()); print(name, 'inward', round(inward, 2), len(pos), 'points', len(tri), 'faces', 'facing', float(nor[:, 2].mean()).__round__(2), pos.min(0).round(2), pos.max(0).round(2))
        meshes.append(dict(name=name, primitives=[dict(attributes=dict(POSITION=put(pos, 'VEC3', 34962, min=pos.min(0).tolist(), max=pos.max(0).tolist()), NORMAL=put(nor.astype(np.float32), 'VEC3', 34962), TEXCOORD_0=put(uv, 'VEC2', 34962)), indices=put(tri.ravel(), 'SCALAR', 34963), material=len(meshes))])); nodes.append(dict(name=name, mesh=len(meshes) - 1))
    head = json.dumps(dict(asset=dict(version='2.0'), scene=0, scenes=[dict(nodes=list(range(len(nodes))))], nodes=nodes, meshes=meshes, materials=[dict(name=f'{one}#door') for one in parts], buffers=[dict(byteLength=len(blob))], bufferViews=views, accessors=acc)).encode(); head += b' ' * (-len(head) % 4); blob += b'\0' * (-len(blob) % 4)
    path.parent.mkdir(parents=True, exist_ok=True); path.write_bytes(struct.pack('<III', 0x46546C67, 2, 28 + len(head) + len(blob)) + struct.pack('<II', len(head), 0x4E4F534A) + head + struct.pack('<II', len(blob), 0x004E4942) + blob); print(path, path.stat().st_size // 1024, 'kB')
glb(HOME / 'pt-door.glb')
# 戸口の輪郭（m。左の足もとから、上を回って、右の足もとまで）。壁の穴と、ページの切り替わりで使う
line = np.stack([(P[::2, 0] - 400) * MM, (FLOOR - P[::2, 1]) * MM], 1); line = line[::-1] if line[0, 0] > line[-1, 0] else line
(HERE.parent / 'src/lib/stage/pt/door.json').write_text(json.dumps([[round(float(x), 3), round(float(max(0, y)), 3)] for x, y in line], separators=(',', ':')) + '\n', encoding='utf-8'); print('outline', len(line), line[0], line[-1])
