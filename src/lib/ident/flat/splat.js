// The rabbit went under as yellow ink, swims through the violet that painted over the last
// logo and leaps out of it. Its ears are tentacles: one hangs over the big S, the other shoots
// round the whole word and carries STUDIO.
export const notes = {
  idea: '这款游戏最早的主角其实是一只白兔子，因为白色看得清沾上的墨。这个标志把兔子请回来，把触手还给它的长耳朵：旧标志被一枪一枪涂掉，兔子在蓝紫色的墨里潜游，跃出来趴在大大的字上，一只耳朵搭着 S，另一只从右边绕到字底，托住 STUDIO。',
  research: '任天堂官方开发访谈：乌贼之前，主角是兔子，白毛显墨，长耳朵会动，从上方也看得出朝向；后来答不上兔子为什么会喷墨，才换成乌贼，并有了人形和墨里两种姿态，“躲进墨里”也变成了带水花的“潜游”。Fami 通访谈：眼睛周围的黑色来自朋克歌手的妆。第三作官方访谈：主题是混沌，街头与反主流文化。官方玩法页：涂地最多的一方获胜，还能在墨里蓄力再跃起。',
  sources: [
    'https://iwataasks.nintendo.com/interviews/wiiu/splatoon/0/1/',
    'https://iwataasks.nintendo.com/interviews/wiiu/splatoon/0/2/',
    'https://iwataasks.nintendo.com/interviews/wiiu/splatoon/0/3/',
    'https://www.famitsu.com/news/201509/09087846.html',
    'https://splatoon.nintendo.com/en/news/ask-the-developer-vol-7-splatoon-3-part-1/',
    'https://splatoon.nintendo.com/ca/gameplay/',
  ],
}
export const overlap = .3
export const legibleAt = .6
export const fit = .915

const TAU = Math.PI * 2, { sin, cos, hypot, atan2, min, max, floor, pow, exp, abs } = Math
const P = d => new Path2D(d)
const sat = x => max(0, min(1, x)), mix = (a, b, x) => a + (b - a) * x
const step = (x, a, b) => { x = sat((x - a) / (b - a)); return x * x * (3 - 2 * x) }
const quick = x => 1 - pow(1 - sat(x), 3)
// A loose spring let go at 0: shoots over the mark and comes to rest on 1. And a knock that rings out.
const boing = (x, f = 1.5, d = 4.2) => x <= 0 ? 0 : 1 - exp(-d * x) * (cos(TAU * f * x) + d / (TAU * f) * sin(TAU * f * x))
const knock = (x, f = 1.5, d = 4) => x <= 0 ? 0 : exp(-d * x) * sin(TAU * f * x)

// lemon against blue-violet, black line, white word
const K = '#0b0812', W = '#fbfcff', Y = '#f8ee24', V = '#5b35f5', V2 = '#a184ff', V3 = '#8b5cff', LIT = '#d9ccff'
const PALE = '#fff8cf', CUP = '#f0cf5c', SPOT = '#cdd2f4'

// When things happen
const FLOOD = .15, DIVE = .196, LEAP = .303, LAND = .425, WRAP = .452, HOLD = .545, SLAP = .777

// The word: one huge S and three small capitals climbing beside it. [path, x, y, angle, size, foot x, foot y, top, start]
const S = P('M205 4C118-14 16 26 0 142C-10 214 34 256 98 270C140 279 158 293 150 308C141 324 104 320 62 306L44 372C100 398 208 394 234 306C250 244 208 204 160 184C128 170 128 138 158 127C184 119 212 124 236 132Z')
const O = P('M0-84C52-86 80-46 78 2C76 52 44 86-2 84C-52 82-80 44-78-4C-76-52-44-82 0-84ZM4-40C-14-42-28-22-26 4C-24 28-10 40 4 38C20 36 28 18 26-4C24-26 16-38 4-40Z')
const R = P('M-68-72Q-30-90 8-88C56-86 76-54 70-22C66 0 52 12 38 20L78 66Q60 84 34 90L-10 38L-12 82Q-34 92-58 84ZM-21-50L-15-6C12-6 28-20 24-36C20-50 0-54-21-50Z')
const A = P('M-26-84Q4-94 32-88L84 74Q62 88 36 88L26 58L-20 60L-28 90Q-56 92-80 80ZM-12 24L16 22L3-32Z')
const word = [
  [S, 106, 318, 0, .73, 130, 392, -6, .345], [O, 336, 528, -.1, .77, 0, 86, -88, .384],
  [R, 444, 498, -.06, .75, 0, 90, -92, .413], [A, 552, 461, -.02, .75, 0, 90, -96, .441]]
const spots = [[26, 190, 9], [56, 224, 18], [100, 206, 11], [104, 250, 13], [160, 226, 24], [204, 262, 15], [196, 320, 19], [148, 348, 14], [102, 356, 22], [226, 296, 8]]
const small = [
  'M34-36C18-52-34-54-36-20C-36 8 4 0 4 14C4 24-16 20-32 10L-38 40C-14 56 38 54 38 14C38-14-2-8-2-20C-2-28 16-26 28-18Z',
  'M-37-48L38-52L36-21L15-20L18 50L-16 50L-13-19L-36-18Z',
  'M-39-50L-7-50L-8 10C-8 24 10 24 10 10L9-50L41-50L38 12C36 62-36 62-38 12Z',
  'M-38-50L2-50C56-48 56 48 0 50L-36 50ZM-7-22L-6 23C22 23 22-22-7-22Z',
  'M-17-50L17-50L15 50L-15 50Z',
  'M0-52C56-52 56 52 0 52C-56 52-56-52 0-52ZM1-23C-16-23-16 23 1 23C18 23 18-23 1-23Z',
].map(P)
const steps = [0, 82, 168, 256, 322, 390]

const head = P('M0-100C60-104 104-74 118-28C130 10 130 50 104 76C78 100 40 104 0 104C-40 104-78 100-104 76C-130 50-130 10-118-28C-104-74-60-104 0-100Z')
// Punk eyeliner: one heavy brow, wings that end in the cheek, thin under the buttons.
const liner = P('M-164-66C-146-56-126-60-106-74C-72-92-30-74 0-46C30-74 72-92 106-74C126-60 146-56 164-66C160-46 146-32 128-25C142-23 150-25 156-29C150-9 130 2 112 4C108 34 86 53 54 52C30 51 13 42 0 24C-13 42-30 51-54 52C-86 53-108 34-112 4C-130 2-150-9-156-29C-150-25-142-23-128-25C-146-32-160-46-164-66Z')
const lids = [P('M-70-53L70-15V90H-70Z'), P('M-70-15L70-53V90H-70Z')]
const cross = P('M-18-12L18 24M18-12L-18 24')
const grin = P('M-50 50Q-34 63-2 66Q34 65 56 44Q50 78 26 88Q-6 98-28 82Q-44 70-50 50Z'), teeth = P('M-24 60Q-12 66 0 65L-8 88Q-10 91-13 87ZM4 65Q18 65 30 59L22 84Q19 89 16 86Z')
const lobe = P('M-8-8C-30-34-66-40-74-22C-80-6-78 14-70 26C-58 40-28 24-8 10Z')

// ---- lines and strips -------------------------------------------------------------------------
// A line through [x, y, half width], sampled evenly: x, y, half width, angle.
function curve(Q, n) {
  const raw = [], pick = i => Q[max(0, min(Q.length - 1, i))]
  for (let i = 0; i < Q.length - 1; i++) for (let j = 0; j < 16; j++) {
    const t = j / 16, a = pick(i - 1), b = pick(i), c = pick(i + 1), d = pick(i + 2)
    raw.push([0, 1, 2].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t)))
  }
  raw.push(Q[Q.length - 1])
  const L = [0]
  for (let i = 1; i < raw.length; i++) L.push(L[i - 1] + hypot(raw[i][0] - raw[i - 1][0], raw[i][1] - raw[i - 1][1]))
  const out = []
  for (let i = 0, k = 0; i <= n; i++) {
    const s = L[L.length - 1] * i / n
    while (k < L.length - 2 && L[k + 1] < s) k++
    const f = (s - L[k]) / max(1e-6, L[k + 1] - L[k])
    out.push([0, 1, 2].map(q => raw[k][q] + (raw[k + 1][q] - raw[k][q]) * f))
  }
  out.len = L[L.length - 1]
  return aim(out)
}
function aim(q) {
  const n = q.length - 1
  for (let i = 0; i <= n; i++) { const a = q[max(0, i - 1)], b = q[min(n, i + 1)]; q[i][3] = atan2(b[1] - a[1], b[0] - a[0]) }
  return q
}
function on(q, v, off = 0) {
  const n = q.length - 1, f = sat(v) * n, k = min(n - 1, floor(f)), r = f - k, A = q[k], B = q[k + 1]
  const d = atan2(sin(B[3] - A[3]), cos(B[3] - A[3])), a = A[3] + d * r, w = max(0, A[2] + (B[2] - A[2]) * r)
  return [A[0] + (B[0] - A[0]) * r - sin(a) * off * w, A[1] + (B[1] - A[1]) * r + cos(a) * off * w, a, w]
}
// The strip between two edges; each edge is an offset in half widths as a function of the place on the line.
function strip(q, lo, hi, a = 0, b = 1) {
  const p = new Path2D(), m = max(5, Math.round((b - a) * (q.length - 1))), back = []
  for (let i = 0; i <= m; i++) {
    const v = a + (b - a) * i / m, g = on(q, v, lo(v, i / m)), h = on(q, v, hi(v, i / m))
    i ? p.lineTo(g[0], g[1]) : p.moveTo(g[0], g[1]); back.push(h)
  }
  while (back.length) { const h = back.pop(); p.lineTo(h[0], h[1]) }
  p.closePath(); return p
}
const leaf = u => pow(sin(Math.PI * sat(u)), .6)

// ---- ears -------------------------------------------------------------------------------------
// At rest each ear lies on a drawn line; its bends are kept so that the ear can be bent back into it.
function ear(Q, n) {
  const q = curve(Q, n), bend = [0]
  for (let i = 1, a = 0; i <= n; i++) {
    const b = atan2(q[i][1] - q[i - 1][1], q[i][0] - q[i - 1][0])
    a = i === 1 ? b : a + atan2(sin(b - a), cos(b - a)); bend.push(a)
  }
  const pick = (v, f, lo) => { const x = max(lo, min(n, v)), k = min(n - 1, floor(x)); return f(k) + (f(k + 1) - f(k)) * (x - k) }
  return { n, len: q.len, root: q[0], bend: v => pick(v * n + .5, i => bend[i], 1), wide: v => pick(v * n, i => q[i][2], 0) }
}
const over = ear([[432, 262, 27], [406, 176, 29], [350, 122, 34], [274, 106, 41], [200, 134, 46], [146, 194, 46], [114, 266, 41], [98, 334, 32], [76, 388, 20], [42, 410, 3]], 56)
const round = ear([[510, 262, 26], [522, 182, 28], [554, 116, 34], [608, 82, 40], [662, 104, 44], [694, 176, 45], [702, 274, 45], [694, 378, 46], [666, 476, 50], [608, 564, 56], [522, 628, 61], [418, 670, 63], [310, 692, 58], [208, 688, 47], [130, 656, 34], [84, 604, 23], [62, 550, 13], [36, 520, 3]], 100)
// Bend it: `turn` gives the direction at each place, `push` moves it sideways like a wave in a rope.
function limb({ n, len }, [x, y], reach, turn, wide, push) {
  const q = [[x, y, wide(0)]], d = len * reach / n
  for (let i = 1; i <= n; i++) { const a = turn((i - .5) / n); x += cos(a) * d; y += sin(a) * d; q.push([x, y, wide(i / n)]) }
  q.len = len * reach
  aim(q)
  if (push) { for (let i = 0; i <= n; i++) { const o = push(i / n), a = q[i][3]; q[i][0] -= sin(a) * o; q[i][1] += cos(a) * o } aim(q) }
  return q
}

// ---- ink --------------------------------------------------------------------------------------
// One splash. Arms: [angle, start radius, length, foot, neck, head, bend]. The film between the arms is pulled taut.
function splash(p, cx, cy, arms, { tight = .88, fat = 1, grow = () => 1, wet } = {}) {
  const n = arms.length
  const Z = arms.map(([a, r, l, f, k, h, b = 0], i) => {
    const ux = cos(a), uy = sin(a), len = l * max(.02, grow(i)), R = r * fat, z = min(1, fat * 1.4)
    const L = (d, s) => { const z = max(0, d) / max(1, len), o = s + b * z * z * len; return [cx + ux * (R + d) - uy * o, cy + uy * (R + d) + ux * o] }
    return { a, r: R, l: len, f: f * z, k: k * z, h: h * z, L }
  })
  Z.forEach((z, i) => {
    const { L, l, f, k, h } = z, e = min(h * 1.7, l * .8), w = Z[(i + 1) % n], first = L(0, -f)
    if (wet) { const [x, y] = L(l - e * .42, 0); wet(x - h * .34, y - h * .4, h) }
    i || p.moveTo(...first)
    p.bezierCurveTo(...L(l * .1, -f * .42), ...L(l * .22, -k * 1.15), ...L(l * .48, -k))
    p.bezierCurveTo(...L(l * .7, -k * .9), ...L(l - e * 1.5, -h * .7), ...L(l - e * .5, -h))
    p.bezierCurveTo(...L(l - e * .02, -h * 1.12), ...L(l + e * .2, -h * .62), ...L(l + e * .2, 0))
    p.bezierCurveTo(...L(l + e * .2, h * .62), ...L(l - e * .02, h * 1.12), ...L(l - e * .5, h))
    p.bezierCurveTo(...L(l - e * 1.5, h * .7), ...L(l * .7, k * .9), ...L(l * .48, k))
    p.bezierCurveTo(...L(l * .22, k * 1.15), ...L(l * .1, f * .42), ...L(0, f))
    // the bay to the next arm
    let d = w.a - z.a; if (d <= 0) d += TAU
    const m = z.a + d / 2, q = (z.r + w.r) / 2 * tight, x = cx + cos(m) * q, y = cy + sin(m) * q, tx = -sin(m) * q * d * .16, ty = cos(m) * q * d * .16
    p.bezierCurveTo(...L(-f * .5, f * 1.5), x - tx, y - ty, x, y)
    p.bezierCurveTo(x + tx, y + ty, ...w.L(-w.f * .5, -w.f * 1.5), ...w.L(0, -w.f))
  })
  p.closePath()
  for (const { L, f } of Z) { const [x, y] = L(-f * .5, 0); p.moveTo(x + f * .95, y); p.arc(x, y, f * .95, 0, TAU) }
  return p
}
const CX = 396, CY = 420
const pool = [
  [-171, 330, 32, 30, 9, 13, .1], [-152, 330, 64, 30, 9, 13, -.1], [-135, 336, 156, 58, 12, 20, .05], [-117, 326, 90, 34, 9, 13, -.05],
  [-95, 318, 80, 36, 10, 16, -.08], [-80, 316, 56, 28, 8, 12, .1], [-58, 330, 106, 36, 10, 15, .08], [-40, 336, 138, 56, 12, 20, -.05],
  [-14, 330, 40, 28, 8, 12, .06], [6, 328, 36, 34, 10, 14, .1], [36, 332, 108, 60, 14, 22, -.06], [55, 330, 86, 34, 10, 15, .08],
  [80, 314, 34, 28, 9, 13, 0], [102, 314, 38, 28, 9, 12, 0], [125, 330, 98, 48, 11, 18, .05], [146, 332, 68, 34, 10, 15, .06], [168, 328, 34, 36, 11, 15, .1]].map(a => [a[0] / 360 * TAU, ...a.slice(1)])
const flung = [[88, 40, 15, 8, .8], [30, 150, 11, 6, .45], [744, 34, 16, 8, -.8], [776, 128, 8, 5, -.6], [776, 545, 10, 6, .2], [754, 744, 15, 8, .7], [38, 754, 12, 7, -.7]]
// Shots at the old logo: [time, x, y, size, colour, direction, seed]
const luck = (n, i) => { const x = sin(n * 12.9898 + i * 78.233) * 43758.5453; return x - floor(x) }
const thrown = (seed, n, r, dir) => Array.from({ length: n }, (_, i) => {
  const a = -Math.PI + TAU * (i + .5 * luck(seed, i)) / n, on = pow(.5 + .5 * cos(a - dir), 2), h = r * (.07 + .08 * luck(seed, i + 20))
  return [a, r * (.84 + .26 * luck(seed, i + 40)), r * (.16 + .34 * luck(seed, i + 60) + .42 * on), r * (.2 + .1 * luck(seed, i + 80)), h * .55, h, (luck(seed, i + 9) - .5) * .3]
})
const shots = [
  [.028, 262, 246, 112, Y, .75, 3], [.058, 556, 330, 122, V, 2.5, 8], [.09, 486, 588, 116, Y, -1.9, 5], [.118, 228, 548, 126, V, -.35, 11],
].map(s => [...s, thrown(s[6], 12, s[3], s[5])])
// Where the swimmer is, s = 0..1: along the edge, then in to the middle.
const track = s => { const a = 2.95 - 3.5 * s, r = 246 * (1 - pow(max(0, s), 2.6)); return [424 + r * cos(a), 432 + r * sin(a)] }
const crown = thrown(21, 13, 112, -1.57).map(([a, r, l, ...z]) => [a, r, l * 1.55, ...z])

// At rest the ink and both tentacle ears keep moving. Every five seconds the free tip coils up and lashes the S,
// later a wave runs back along the long ear and STUDIO rides on it. Leaving, the free tip waves.
export const rest = .7
const ROUND = 2.1, WAVE = 1.62
export function paint({ c }, t, now = t) {
  const T = now < rest ? t : rest + (now - rest) % ROUND, live = step(t, .56, .66), bye = step(t, .79, .85) * (1 - step(t, .92, .99))
  const u = c.canvas.width / 800
  c.setTransform(u, 0, 0, u, 0, 0)
  const fill = (p, col) => { c.fillStyle = col; c.fill(p, 'evenodd') }
  const pour = (p, col) => { c.fillStyle = col; c.fill(p) }
  const line = (p, col, w) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(p) }
  const at = (x, y, a, f, sx = 1, sy = sx) => { c.save(); c.translate(x, y); if (a) c.rotate(a); if (sx !== 1 || sy !== 1) c.scale(sx, sy); f(); c.restore() }
  const dot = (x, y, rx, ry, col, a = 0) => { if (rx <= 0 || ry <= 0) return; c.fillStyle = col; c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, TAU); c.fill() }
  const inside = (p, f) => { c.save(); c.clip(p, 'evenodd'); f(); c.restore() }
  const shine = (d, w, col = LIT) => { c.strokeStyle = col; c.lineWidth = w; c.stroke(P(d)) }
  // Ink that still runs down a surface: covers everything below `y`, with tails that lag behind.
  const film = (x0, x1, y, y1, col, n = 5) => {
    const p = new Path2D(), w = (x1 - x0) / n
    p.moveTo(x0, y1); p.lineTo(x0, y)
    for (let i = 0; i < n; i++) { const x = x0 + w * i, h = 18 + 34 * luck(4, i); p.bezierCurveTo(x + w * .3, y + 6, x + w * .3, y - h, x + w * .5, y - h); p.bezierCurveTo(x + w * .7, y - h, x + w * .7, y + 6, x + w, y) }
    p.lineTo(x1, y1); p.closePath(); fill(p, col)
  }
  const blow = knock((t - LAND) / .12, 1.4, 3.6) + .7 * knock((t - HOLD) / .12, 1.4, 3.6) + .8 * knock((T - SLAP) / .11, 1.5, 3.6)

  // ---- painting over the old logo ----
  const gone = 1 - step(t, .2, .25)
  if (gone > 0) for (const [t0, x, y, r, col, dir, , arms] of shots) {
    const age = t - t0
    if (age < -.022) continue
    if (age < 0) {
      const far = -age / .022
      for (const [b, k] of [[0, 1], [.34, .5], [.6, .32]]) { const q = far + b; if (q < 1) dot(x - cos(dir) * 185 * q, y - sin(dir) * 185 * q, r * .3 * k * (1.3 - q * .6), r * .13 * k, col, dir) }
      continue
    }
    const drops = []
    pour(splash(new Path2D(), x, y, arms, { tight: .84, fat: boing(age / .065, .9, 4.2) * gone, grow: () => boing((age - .004) / .085, .9, 3.6), wet: (...z) => drops.push(z) }), col)
    for (let j = 0; j < 2; j++) {
      // fresh ink runs
      const l = min(765 - y - r * .7, r * (.9 + .8 * luck(x, j)) * step(age, .02, .1)) * gone, w = r * (.11 + .04 * j), X = x + r * (j ? .46 : -.34)
      if (l > 4) { dot(X, y + r * .7 + l, w * .95, w * 1.25, col); fill(P(`M${X - w * 1.7} ${y + r * .45}Q${X - w * .5} ${y + r * .8} ${X - w * .62} ${y + r * .7 + l}H${X + w * .62}Q${X + w * .5} ${y + r * .8} ${X + w * 1.7} ${y + r * .45}Z`), col) }
    }
    if (gone === 1) for (const [a, b, h] of drops) dot(a, b, h * .3, h * .19, col === Y ? W : LIT, -.75)
  }

  // ---- the pool ----
  if (t > FLOOD) {
    const age = t - FLOOD, drops = [], still = step(t, .29, .36), s = (t - DIVE) / (LEAP - DIVE), [mx, my] = track(sat(s)), ma = atan2(my - CY, mx - CX)
    const near = a => .45 * exp(-pow(atan2(sin(a - ma), cos(a - ma)) / .3, 2)) * step(hypot(mx - CX, my - CY), 120, 250) * step(s, 0, .1) * (1 - step(s, .9, 1))
    pour(splash(new Path2D(), CX, CY, pool, {
      fat: boing(age / .11, .75, 3.8), wet: (...z) => drops.push(z),
      grow: i => boing((age - .05 - (pool[i][2] < 72 ? .085 : 0)) / .17, 1.1, 4.4) * (1 + .05 * sin(TAU * (1.2 * now + i * .37))) + .2 * blow * (i % 3 ? 1 : -.6) + near(pool[i][0]),
    }), V)
    for (const [x, y, h] of drops) dot(x, y, h * .3, h * .19, LIT, -.75)
    const out = quick((t - LEAP) / .1)
    if (out > 0) for (const [x, y, l, b, a] of flung) dot(mix(CX, x, .55 + .45 * out), mix(CY, y, .55 + .45 * out) + 5 * live * sin(TAU * .8 * now + x), l * out, b * out, V, a)
    if (still > 0) {
      shine('M214 262Q232 214 276 194', 9 * still); dot(203, 292, 5 * still, 5 * still, LIT)
      shine('M66 476Q64 500 72 524', 8 * still); dot(78, 544, 4.5 * still, 4.5 * still, LIT)
      shine('M424 122Q432 112 446 108', 7 * still); shine('M676 640Q664 652 648 656', 8 * still); dot(690, 626, 4.5 * still, 4.5 * still, LIT)
    }
    // ---- it swims: a body, two long ears behind it, and the wake ----
    if (s > 0 && s < 1.16) {
      const thick = step(s, 0, .16) * (1 - step(s, .96, 1.16)), [hx, hy] = track(min(1, s)), [ix, iy] = track(min(1, s) - .03), dir = atan2(hy - iy, hx - ix)
      const tail = (side, from, long, wide, open, wag) => {
        const q = []
        for (let i = 0; i <= 22; i++) {
          const v = i / 22, z = s - from - long * v, [x, y] = track(min(1, z)), [X, Y] = track(min(1, z) - .01), a = atan2(y - Y, x - X)
          const o = side * (open[0] + open[1] * pow(v, .8)) + side * wag * sin(v * 5 - t * 150) * v
          q.push([x - sin(a) * o, y + cos(a) * o, thick * wide(v), 0])
        }
        fill(strip(aim(q), () => -1, () => 1), V3)
      }
      for (const j of [-1, 1]) tail(j, .05, .24, v => mix(17, 31, step(v, .1, .75)) * Math.sqrt(max(0, 1 - pow(max(0, v - .78) / .22, 2))), [24, 58], 7)
      dot(hx, hy, 70 * thick, 63 * thick, V3, dir)
      for (const j of [-1, 1]) dot(hx + cos(dir) * 16 - sin(dir) * j * 25, hy + sin(dir) * 16 + cos(dir) * j * 25, 13 * thick, 13 * thick, V)
      dot(hx + cos(dir) * 34 - 9, hy + sin(dir) * 34 - 20, 17 * thick, 7 * thick, LIT, dir)
    }
  }
  if (t < LEAP) return

  // ---- the leap ----
  const p = (t - LEAP) / (LAND - LEAP), q = t - LAND
  if (p < 1.1) {
    const a = quick(p), left = 1 - step(p, .45, 1.1), beads = []
    pour(splash(new Path2D(), 424, 432, crown, { tight: .66, fat: (.3 + 1.1 * a) * left, grow: () => (.35 + 2 * a) * left, wet: (...z) => beads.push(z) }), V3)
    for (const [x, y, h] of beads) dot(x, y, h * .32 * left, h * .2 * left, LIT, -.75)
    // drops thrown clear of it
    for (let i = 0; i < 12; i++) {
      const d = TAU * (i + .6 * luck(7, i)) / 12, far = 70 + (190 + 130 * luck(8, i)) * a, r = (8 + 9 * luck(9, i)) * left
      const X = 424 + far * cos(d), Y = 432 + far * sin(d) + 30 * p * p
      dot(X, Y, r * (1.9 - a * .8), r, V3, d); dot(X - r * .3, Y - r * .35, r * .34, r * .22, LIT, -.75)
    }
  }
  let x = 468, y = 314, turn = .1, sx = 1, sy = 1, size = 1, squint = 0
  if (p < 1) {
    x = mix(424, 468, p); y = mix(440, 314, p) - 540 * p * (1 - p)
    size = mix(.4, 1, step(p, -.06, .3)) + .1 * sin(Math.PI * sat((p - .15) / .85)); turn = mix(-.42, .16, step(p, .1, 1))
    sy = 1 + .34 * (1 - step(p, .1, .6)) + .1 * step(p, .75, 1); sx = 1 / Math.sqrt(sy); squint = -22 * (1 - step(p, .85, 1))
  } else {
    sy = 1 + .1 * exp(-q * 60) - .25 * knock(q / .06, .95, 1.5); sx = 1 + (1 - sy) * .75
    y += 10 * knock(q / .06, .95, 1.5)
    turn += .15 * sin((q - .018) * TAU / .034) * step(q, .016, .03) * (1 - step(q, .07, .125))
    squint = 26 * exp(-pow((q - .012) / .012, 2))
  }
  const look = step(T, .705, .735) * (1 - step(T, .83, .87)), side = step(T, WAVE - .05, WAVE) * (1 - step(T, WAVE + .34, WAVE + .39)), gx = -10 * look + 11 * side, gy = p < 1 ? mix(-9, 9, step(p, .3, .9)) : 9 * (1 - step(q, .01, .05)) - 3 * look + 6 * side
  const alive = step(t, .56, .66) * (1 - step(t, .95, 1))
  turn += alive * .02 * sin(TAU * .95 * now) + .05 * bye; sy *= 1 + .014 * alive * sin(TAU * 1.3 * now)
  const hit = T - SLAP
  squint += 30 * (exp(-pow((hit - .012) / .022, 2)) + exp(-pow((T - 1.3) / .02, 2)) + exp(-pow((T - 2.36) / .02, 2))); turn -= .05 * knock(hit / .1, 1.3, 3.4)
  // a point of the head, seen from the resting pose
  const spot = ([X, Y]) => {
    const a = X - 468, b = Y - 314, ca = cos(turn - .1), sa = sin(turn - .1), d = a * sx * size, e = b * sy * size
    return [x + d * ca - e * sa, y + d * sa + e * ca]
  }

  // ---- ears ----
  const trail = v => 1 - step(t - .022 * v, .338, .378), lie = v => boing((t - .4 - .026 * v) / .125, 1.3, 3.9)
  const firm = v => { const x = max(0, t - .402 - .016 * v) / .0115; return 1 - exp(-x) * (1 + x) }
  const lift = step(T, .712, .757) * (1 - step(T, .764, SLAP)), pull = step(T, .7, .73) * (1 - step(T, .766, SLAP + .006)), sway = v => alive * .075 * v * sin(TAU * (.95 * now - .45 * v))
  // The hanging ear trails, spreads, falls over the S. Later its tip coils up and lashes the S.
  const left = limb(over, spot(over.root), size * mix(.54, 1, boing((t - .422) / .1, 1, 4.2)) * (1 - .27 * pull), v => {
    const free = mix(mix(-2.3, -4.2, v), mix(-1.75, -4.65, step(v, 0, .34)), trail(v))
    return mix(free, over.bend(v), lie(v)) + sway(v) + step(v, .4, 1) * (max(2.9 * lift, bye * (1.7 + .55 * sin(48 * (t - .79)))) - .55 * knock(hit / .12, 1.3, 3)) + (turn - .1) * (1 - v)
  }, v => over.wide(v) * min(1, size) * (1 + .1 * pull))
  // The long one starts as an ordinary ear, then shoots round the word.
  const reach = mix(mix(.235, .37, step(t, .415, .45)), 1, quick((t - WRAP) / (HOLD - WRAP)))
  const brief = v => 42 * pow(sin(Math.PI * min(1, .18 + v * .82)), .7) + 2, full = step(reach, .37, .85)
  const right = limb(round, spot(round.root), size * reach, v => {
    const free = mix(mix(-1.15, 1.7, v), mix(-1.4, 1.5, step(v, 0, .3)), trail(v))
    return mix(free, round.bend(v * reach), firm(v)) + (turn - .1) * (1 - v) * .4
  }, v => mix(brief(v), round.wide(v * reach) * mix(pow(min(1, (1.002 - v) / .16), .62), 1, step(reach, .94, 1)), full) * min(1, size), v => {
    const s = v * reach
    return alive * 3 * step(s, .1, .4) * sin(TAU * (2.1 * s - 1.1 * now)) + 11 * exp(-pow((s - (T - SLAP - .02) / .085) / .085, 2)) * step(T, SLAP, SLAP + .03) + 10 * exp(-pow((s - 1.15 + (T - WAVE) / .34) / .09, 2)) * step(T, WAVE, WAVE + .06) + 8 * knock((t - HOLD) / .1, 1.2, 3.4) * step(s, .4, .8)
  })
  const ears = [right, left].map(q => strip(q, () => -1, () => 1))
  at(9, 12, 0, () => ears.forEach(b => line(b, Y, 26)))
  at(5, 7, 0, () => ears.forEach(b => line(b, V3, 26)))
  ears.forEach(b => { line(b, K, 25); fill(b, Y) })
  const cup = (q, v, off, r, flat = 1) => { const [x, y, a] = on(q, v, off); dot(x, y, r, r * .9 * flat, CUP, a); dot(x - 1, y - 2 * flat, r * .6, r * .52 * flat, W, a) }
  // The inside of an ear is the sucker side of a tentacle.
  fill(strip(left, (v, z) => -.62 * leaf(z), (v, z) => .6 * leaf(z), .2, .95), PALE)
  for (const [v, r] of [[.31, 7], [.39, 11], [.485, 14], [.585, 15.5], [.685, 13], [.775, 10], [.85, 7]]) cup(left, v, 0, r)
  // The long ear turns its inside towards the word it holds.
  const twist = v => step(v * reach, .2, .4) * full
  const lo = (v, z) => mix(-.58, .5, twist(v)) * min(1, z * 6) + (1 - min(1, z * 6)) * .02, hi = (v, z) => mix(.62, .97, twist(v)) * min(1, z * 6) + (1 - min(1, z * 6)) * .02
  const taper = z => mix(leaf(.12 + .88 * z), 1, full)
  fill(strip(right, (v, z) => lo(v, z) * taper(z), (v, z) => hi(v, z) * taper(z), .07 / reach, .97), PALE)
  for (const [s, r] of [[.11, 7], [.15, 11], [.195, 14], [.243, 14], [.29, 12.5], [.335, 11], [.38, 10.5], [.425, 10.5], [.47, 10.5], [.515, 11], [.56, 11], [.605, 11], [.65, 11], [.695, 10.5], [.74, 10], [.785, 9.5], [.83, 8.5], [.875, 7]]) {
    const v = s / reach; if (v > .9) break
    const m = (lo(v, 1) + hi(v, 1)) / 2, w = (hi(v, 1) - lo(v, 1)) / 1.2; cup(right, v, m, r * min(1, (.95 - v) * 8), max(.5, min(1, w)))
  }
  const gleam = (q, off, a, b, w, more) => {
    fill(strip(q, (v, z) => off - w * leaf(z), (v, z) => off + w * leaf(z), a, b), W)
    const [x, y, r] = on(q, more, off); dot(x, y, 5, 4, W, r)
  }
  gleam(left, .8, .3, .6, .085, .64)
  gleam(right, -.77, .06 / reach, .2 / reach, .09, .228 / reach)
  if (reach > .7) gleam(right, -.1, .47 / reach, .56 / reach, .09, .585 / reach)
  // STUDIO sits on the long ear and rides on every wave that runs along it.
  small.forEach((d, i) => {
    const s = .815 - steps[i] * .8 / round.len, pop = boing((t - .512 - .0115 * i) / .1, 1.5, 4)
    if (pop < .1) return
    const [x, y, a] = on(right, s / reach, -.24); at(x, y, a + Math.PI, () => fill(d, K), .76 * pop, .76 * mix(1.5, 1, sat(pop)) * pop)
  })

  // ---- head ----
  at(x, y, turn, () => {
    line(head, K, 25); fill(head, Y)
    line(liner, K, 7); fill(liner, K)
    for (const j of [0, 1]) at(j ? 52 : -52, -8, 0, () => { c.translate(0, squint); c.clip(lids[j]); c.translate(0, -squint); dot(0, 0, 48, 50, W); at(gx, gy, 0, () => line(cross, K, 15)) })
    line(grin, K, 8); fill(grin, K); fill(teeth, W)
    shine('M-86-68Q-66-84-40-88', 7, W); shine('M-112 10Q-114 26-109 40', 6, W)
    const drain = step(p, -.1, .72)
    if (drain < 1) inside(head, () => film(-140, 140, mix(-90, 150, drain), 130, V))
  }, 1.14 * size * sx, 1.14 * size * sy)
  const [bx, by] = spot([560, 206])
  at(bx, by, .62 + (turn - .1) * 1.6 + .3 * knock((t - LAND - .01) / .1, 1.6, 3.4) + .16 * knock(hit / .1, 1.7, 3.4), () => {
    for (const j of [1, -1]) at(0, 0, 0, () => { line(lobe, K, 28); fill(lobe, V2) }, j, 1)
    dot(0, 0, 28, 29, K); dot(0, 0, 17, 18, V2)
    shine('M-64-10Q-64-16-56-20', 6, W); shine('M24-6Q34-20 48-24', 6, W); dot(-6, -6, 4, 3, W, -.7)
  }, .8 * size)

  // ---- the word pops out of the ink ----
  const poses = word.map(([d, X, Y, a, s, fx, fy, top, t0], i) => {
    const k = (t - t0) / .13, grow = boing(k, 1.35, 4), wide = boing(k - .06, 1.7, 3.6)
    const j = (i ? 1.1 : 1.7) * knock((hit - .008 - .022 * i) / .1, 1.4, 3.4), h = knock((t - HOLD - .012 * (3 - i)) / .1, 1.4, 3.4)
    return grow < .1 ? null : [d, X, Y, a, s, fx, fy, top, max(.02, wide) * (1 + .05 * j + .013 * alive * sin(TAU * .95 * now - i)), grow * (1 - .07 * j - .05 * h - .015 * alive * sin(TAU * .95 * now - i)), (i ? 0 : 5) * j, k, -9 * max(0, j)]
  })
  const each = f => poses.forEach(z => z && at(z[1] + z[10], z[2] + z[12], z[3], () => { c.scale(z[4], z[4]); c.translate(z[5], z[6]); c.scale(z[8], z[9]); c.translate(-z[5], -z[6]); f(z[0], z) }))
  at(10, 14, 0, () => each(d => line(d, Y, 42)))
  at(5, 7, 0, () => each(d => line(d, V3, 42)))
  each(d => { line(d, K, 43); c.fillStyle = K; c.fill(d) })
  each((d, z) => {
    line(d, W, 8); fill(d, W)
    if (d === S) inside(S, () => spots.forEach(([x, y, r], i) => { const k = boing((t - .47 - .008 * i) / .1, 1.3, 4); dot(x, y, r * k, r * .94 * k, SPOT) }))
    const run = step(z[11], .1, 1.05)
    if (run < 1) inside(d, () => { const [l, r] = d === S ? [-10, 250] : [-90, 90]; film(l, r, mix(z[7] - 40, z[6] + 60, run), z[6] + 20, V, d === S ? 6 : 4) })
  })
}

export const shader = `
// Two heights: x for the form, y the same for every ink, so that a reflection runs across the line where two inks meet.
vec2 splatTop(vec2 uv,float lod){vec3 c=textureLod(liveMap,uv,lod).rgb;return vec2(max(c.r,max(c.g,c.b)),min(1.,dot(c,vec3(.66))));}
// Cubic smoothing of one mip level, so that the relief has no steps.
vec2 splatSoft(vec2 uv,float lod){
 vec2 s=vec2(textureSize(liveMap,int(lod))),x=uv*s-.5,f=fract(x);x-=f;
 vec2 f2=f*f,f3=f2*f,a=(1.-f)*(1.-f)*(1.-f)/6.,b=(4.-6.*f2+3.*f3)/6.,c=(1.+3.*f+3.*f2-3.*f3)/6.,d=f3/6.;
 vec2 g=a+b,h=c+d,p=(x-.5+b/g)/s,q=(x+1.5+d/h)/s;
 return g.y*(g.x*splatTop(p,lod)+h.x*splatTop(vec2(q.x,p.y),lod))+h.y*(g.x*splatTop(vec2(p.x,q.y),lod)+h.x*splatTop(q,lod));
}
// Slope of both heights at one size: xy form, zw reflection.
vec4 splatSlope(vec2 uv,float lod){
 vec2 e=1./vec2(textureSize(liveMap,int(lod)));
 vec2 x=splatSoft(uv-vec2(e.x,0.),lod)-splatSoft(uv+vec2(e.x,0.),lod),y=splatSoft(uv-vec2(0.,e.y),lod)-splatSoft(uv+vec2(0.,e.y),lod);
 return vec4(x.x,y.x,x.y,y.y);
}
const vec2 splatSun=vec2(-.585,-.811);
// Light violet lies on top of the violet: the swimmer, its wake, the crown of the leap.
float splatRise(vec2 uv,float lod){return smoothstep(.2,.37,textureLod(liveMap,uv,lod).g);}
vec2 splatRidge(vec2 uv,float lod,float e){
 vec2 d=vec2(e,0.)/800.;
 return vec2(splatRise(uv-d.xy,lod)-splatRise(uv+d.xy,lod),splatRise(uv-d.yx,lod)-splatRise(uv+d.yx,lod));
}
// Slope of a ring that runs outwards from c, q after the knock.
vec2 splatRing(vec2 P,vec2 c,float q,float speed,float wide){
 vec2 d=P-c;float r=length(d)+.01,x=(r-speed*q)/wide;
 return q<=0.?vec2(0.):d/r*x*exp(-x*x)*exp(-q*13.);
}
vec4 splatLayer(sampler2D tex,vec2 uv,float t){
 vec4 a=textureLod(tex,uv,0.);
 vec3 c=a.rgb/max(a.a,.001);
 float top=max(c.r,max(c.g,c.b)),bottom=min(c.r,min(c.g,c.b)),solid=smoothstep(.3,.58,top),ink=smoothstep(.2,.6,top-bottom);
 // Black line work is the valley of the relief, everything it encloses swells up.
 vec4 fine=splatSlope(uv,2.),mid=splatSlope(uv,3.),wide=splatSlope(uv,4.);
 vec2 g=fine.xy*.9+mid.xy*1.1+wide.xy*.9,q=mid.zw*1.5+wide.zw*1.7;
 // The pool keeps moving with whatever happens in it.
 float pool=sat(1.4-min(length(c-vec3(.357,.208,.961)),length(c-vec3(.545,.361,1.)))*7.);
 vec2 P=uv*800.,w=vec2(0.);
 if(pool>0.){
  // Slow swell: its crests carry the reflections.
  vec2 b=P*.0115+vec2(1.3*sin(P.y*.009+now*4.),1.1*sin(P.x*.0085-now*3.2));
  w+=vec2(cos(b.x*1.1+b.y*.6+now*4.8)+.7*cos(b.x*1.7-b.y*1.2-now*5.6),.8*cos(b.x*.6+b.y*1.3+now*4.8)-.6*cos(b.x*1.7-b.y*1.2-now*5.6))*-.21*smoothstep(.17,.24,t);
  if(t<.45)w+=(splatRidge(uv,1.6,4.)*.35+splatRidge(uv,2.8,11.)*.5)*smoothstep(.15,.2,t);
  w+=splatRing(P,vec2(424.,432.),t-.292,1900.,46.)*1.5+splatRing(P,vec2(468.,400.),t-.425,1700.,40.)*1.1;
  w+=splatRing(P,vec2(120.,620.),t-.54,1500.,34.)*.9+splatRing(P,vec2(120.,380.),(now<.7?t:.7+mod(now-.7,2.1))-.777,1300.,32.)*.9;
  g+=w*pool;
 }
 vec3 n=normalize(vec3(g*1.25,.8));
 vec3 l=normalize(vec3(-.52,-.72,.66));
 float d=dot(n,l),lit=smoothstep(-.35,.72,d),blue=sat((c.b-c.g)*1.7);
 // Shadows keep their colour: lemon turns to amber, violet to deep blue, white to lilac.
 vec3 low=c*mix(vec3(.70,.72,.90),mix(vec3(.95,.70,.28),vec3(.48,.36,.74),blue),ink);
 vec3 shaded=mix(low,c*1.03,lit);
 float s=dot(normalize(vec3(q*1.3,.8)),normalize(l+vec3(0.,0.,1.)));
 shaded+=vec3(1.)*smoothstep(.93,1.,s)*smoothstep(.06,.2,length(q))*ink*.1;
 shaded=mix(shaded,vec3(.85,.80,1.),smoothstep(.34,.52,dot(w,splatSun))*pool*.9);
 return vec4(mix(c,shaded,solid)*a.a,a.a);
}
// Height of the old picture, whatever it is made of.
float splatOld(vec2 uv,float lod){vec4 c=textureLod(prevMap,uv,lod);return c.a*(.45+.55*max(c.r,max(c.g,c.b)));}
vec4 splatCut(vec2 uv,float t,vec2 p,float k){
 vec2 P=uv*800.,push=vec2(0.);
 // Every hit throws the old lines outwards, they swing back.
 vec3 hits[5]=vec3[5](vec3(262.,246.,.028),vec3(556.,330.,.058),vec3(486.,588.,.09),vec3(228.,548.,.118),vec3(396.,420.,.15));
 for(int i=0;i<5;i++){
  float q=t-hits[i].z;
  if(q>0.){ // never by more than half the way to the middle: one spot of the old logo would fill the whole blot
   vec2 d=P-hits[i].xy;float r=length(d)+1.;
   push+=d/r*min(exp(-sq((r-60.-2100.*q)/72.))*54.,.5*r)*exp(-q*15.)*smoothstep(0.,.012,q);
  }
 }
 // The flood pulls what is left of it into the pool.
 vec2 heart=vec2(396.,420.),old=heart+(P-push-heart)*(1.+.42*smoothstep(.55,.92,k));
 vec4 a=textureLod(prevMap,old/800.,0.);
 vec4 ink=splatLayer(liveMap,uv,t);
 // Wherever ink is near, the old lines soak it up.
 vec4 near=textureLod(liveMap,uv,4.6);
 vec3 dye=near.rgb/max(near.a,.001);dye/=max(.001,max(dye.r,max(dye.g,dye.b)));
 float bright=max(a.r,max(a.g,a.b));
 a.rgb=mix(a.rgb,dye*max(bright,.55*a.a),smoothstep(.04,.4,near.a)*.85);
 // Under the ink they stay as a relief that slowly sags and levels out.
 float sag=(.35+.65*noise(vec2(P.x/38.,3.)))*70.*smoothstep(.1,.85,k);
 vec2 o=(old-vec2(0.,sag))/800.,e=vec2(3.,0.)/800.;
 vec2 rise=vec2(splatOld(o-e.xy,1.6)-splatOld(o+e.xy,1.6),splatOld(o-e.yx,1.6)-splatOld(o+e.yx,1.6));
 rise+=1.3*vec2(splatOld(o-e.xy*3.,3.)-splatOld(o+e.xy*3.,3.),splatOld(o-e.yx*3.,3.)-splatOld(o+e.yx*3.,3.));
 float show=1.-smoothstep(.5,.9,k),f=dot(rise,splatSun)*show;
 vec3 deep=ink.rgb*mix(vec3(.95,.66,.25),vec3(.42,.30,.72),smoothstep(.0,.5,ink.b-ink.g));
 ink.rgb=mix(ink.rgb,deep,sat(-f*1.1));
 ink.rgb=mix(ink.rgb,vec3(1.)*ink.a,smoothstep(.30,.62,f)*.75);
 return ink+a*(1.-ink.a)*(1.-smoothstep(.86,.97,k));
}
`
// The same story without a graphics card: painted over, drawn into the pool.
export function enter2d(c, old, live, k) {
  const n = c.canvas.width, s = 1 - .3 * step(k, .55, .92)
  c.save(); c.globalAlpha = 1 - step(k, .86, .97)
  c.translate(n * .495, n * .525); c.scale(s, s); c.translate(-n * .495, -n * .525); c.drawImage(old, 0, 0, n, n); c.restore()
  c.drawImage(live, 0, 0, n, n)
}
