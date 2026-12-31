// SORA STUDIO：図面の上のものが、縫われて、手に取れる実物になる。
// 針が図面を引き、木枠が組まれ、布が張られ、うさぎがふくらみ、目が縫われ、字が刺繍される。離れるときは、糸がすべてを巻き取って、ボタン 1 つになる。
// 形と質感は Blender で作った（second/paint/sora_set.py）。同じ場面を、絵（paint）と、面の向き（relief）の 2 枚に描き、sora-shader.js が、動く明かりで照らす。
import { back, clamp, lerp, lin, out, ramp, S, sample, sprites, TAU, through } from '../kit.js'
import { table } from '../tables/sora.js'
import { LETTERS, PATTERN } from '../tables/sora-lines.js'
import { ASIDE, DIAL, DIALS, HEART, NECK, shader, TIE } from './sora-shader.js'

export { shader }
export const notes = {
  idea: 'What is drawn on the plan gets sewn until it can be held: a needle draws the lines, a wooden hoop and blue cloth close round them, the rabbit fills out, its eyes are sewn on and the name is embroidered.',
  research: 'The studio mark (src/lib/mark-shape.ts) keeps its places and proportions. Embroidery hoops with a brass screw, raised satin stitch over felt, woven labels, four-hole buttons and lop-eared plush rabbits.',
}
// sheet：色の絵。bumps：同じ割り付けの凹凸（上半分は左右の傾き、下半分は上下の傾き）
export const maps = { sheet: new URL('../../../assets/marks/sora.webp', import.meta.url).href, bumps: new URL('../../../assets/marks/sora-relief.webp', import.meta.url).href }
export const overlap = .24
export const legibleAt = .56
export const rest = .66
// 糸の 1 本ずつまで照らすので、凹凸の絵も、色の絵と同じ細かさで描く
export const fine = true

const { sin, cos, PI, min, max, exp, atan2, hypot } = Math
const WORD = 'SORA'
/** ぶつかって、だんだん収まる揺れ */
const ring = (t, at, d, w) => t < at ? 0 : exp(-(t - at) / d) * sin((t - at) * w)
const bump = (v, a, b) => v <= a || v >= b ? 0 : sin(PI * (v - a) / (b - a))
const mix = (P, Q, k) => P.map((v, i) => lerp(v, Q[i], k))

// ---- 時刻。木枠の 6 本が、向かい合わせに組まれていく順番と、うさぎの各部分ができる時刻
const BARS = [0, 3, 1, 4, 2, 5].map((bar, n) => [bar, .176 + .019 * n])
const PUFF = [.295, .425], EYE = [.462, .486], KNOT = .452
const FELT = i => .285 + .022 * i, SEW = i => .372 + .042 * i, SEWS = .082
const ROLL = [.500, .592], LANDS = .640

// ---- 生きている間のしぐさ：左を見て、右の針を見て（針が宙返りする）、首をかしげて、上を見る。[時刻, 左右, 上下, かしげ]
const TURN = 4.6
const LOOKS = [[0, 0, 0, 0], [.42, -.27, .02, -.02], [.95, -.27, .02, -.02], [1.28, .29, .15, .05], [2.05, .29, .12, .05], [2.42, 0, -.02, 0], [2.72, 0, .02, -.10], [3.20, 0, .02, -.10], [3.50, -.12, -.17, .02], [3.95, -.12, -.17, .02], [4.35, 0, 0, 0], [TURN, 0, 0, 0]]
const FLIP = [1.46, 1.84], HOP = [2.62, 3.02]
function look(w) {
  if (w <= 0) return [0, 0, 0]
  const e = w % TURN, i = LOOKS.findIndex(q => q[0] > e), a = LOOKS[i - 1], b = LOOKS[i]
  return mix(a, b, S(e, a[0], b[0])).slice(1)
}

// ---- 針。形になる間の道のり：六角形を引き、うさぎのうしろを抜け、字を縫って、右へ収まる
const WAY = [[0, 400, 40], [.03, 400, 64], [.066, 596, 176], [.10, 606, 300], [.133, 590, 416], [.168, 404, 530], [.205, 398, 390], [.243, 404, 170], [.278, 330, 62], [.312, 172, 150], [.342, 104, 330], [.368, 128, 520], [.388, 176, 606], [.414, 236, 650], [.440, 292, 562], [.466, 344, 650], [.492, 398, 560], [.518, 450, 650], [.544, 504, 562], [.566, 560, 648], [.588, 628, 654], [.606, 634, 716], [.622, 572, 738], [.640, 604, 710], [.70, 612, 706]]
const REST = { x: 612, y: 706, a: -.124 }, TAIL = [533, 716], EYELET = 50
function along(t) {
  t = clamp(t, 0, WAY[WAY.length - 1][0] - 1e-6)
  const i = WAY.findIndex(q => q[0] > t) - 1, [a, b] = [WAY[i], WAY[i + 1]], d = b[0] - a[0], u = (t - a[0]) / d
  const slope = (n, k) => { const p = WAY[max(0, n - 1)], q = WAY[min(WAY.length - 1, n + 1)]; return (q[k] - p[k]) / (q[0] - p[0]) * d }
  return [1, 2].map(k => { const m = slope(i, k), n = slope(i + 1, k); return (2 * u ** 3 - 3 * u * u + 1) * a[k] + (u ** 3 - 2 * u * u + u) * m + (3 * u * u - 2 * u ** 3) * b[k] + (u ** 3 - u * u) * n })
}
/** 離れるとき：右下から、木枠のまわりを 2 周して、真ん中へ締めていく。lead は、いまの時刻（先に巻いた糸も、いっしょに締まる） */
const HUB = [400, 318]
const radius = L => lerp(436, 58, S(L, .06, .74))
function winding(L, lead = L) {
  const a = 1.066 - TAU * 1.9 * S(L, .02, .86), r = min(radius(L), radius(lead) + 10)
  return [HUB[0] + cos(a) * r * lerp(1, .98, L), HUB[1] + sin(a) * r]
}
function needle(t, L, w) {
  if (L > 0) {
    const [x, y] = winding(L), [X, Y] = winding(L - .012), end = S(L, .72, .86), a = atan2(y - Y, x - X)
    const live = needle(rest, 0, w), k = S(L, 0, .10)
    return { x: lerp(lerp(live.x, x, k), HUB[0], end), y: lerp(lerp(live.y, y, k), HUB[1], end), a: k < 1 ? live.a + (a - live.a) * k : a + (-2.5 - PI * 2 - a) * end }
  }
  if (t < rest) {
    const [x, y] = along(t), [X, Y] = along(t - .004), k = S(t, .616, LANDS + .012)
    let a = atan2(y - Y, x - X) - REST.a
    a -= TAU * Math.round(a / TAU)
    return { x: lerp(x, REST.x, k), y: lerp(y, REST.y, k), a: REST.a + a * (1 - k) }
  }
  const e = w % TURN, f = S(e, ...FLIP), up = bump(e, ...FLIP)
  return { x: REST.x + 2.5 * sin(w * 1.7) + 10 * up, y: REST.y + 3.5 * sin(w * 2.3) - 62 * up, a: REST.a + .035 * sin(w * 1.9) - TAU * f }
}
const eyelet = q => [q.x - cos(q.a) * EYELET, q.y - sin(q.a) * EYELET]
/** 針穴から、織標の端までの糸。点の数はいつも同じ（飛んでいる糸から、この形へ、なめらかに落ち着かせる） */
const LINKS = 28
function slack(q, w) {
  const E = eyelet(q), s = 2.2 * sin(w * 2.1), far = hypot(E[0] - 562, E[1] - 712)
  const P = [E, [E[0] - 5, E[1] + 9], [lerp(E[0], TAIL[0], .55), lerp(E[1], TAIL[1], .55) + 9 + .22 * far + s], [TAIL[0] + 9, TAIL[1] + 5], TAIL]
  return resample(sample(P, 10).map(p => [p[0], p[1]]), LINKS)
}
function resample(P, n) {
  const far = [0]
  for (let i = 1; i < P.length; i++) far.push(far[i - 1] + hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]))
  let i = 1
  return Array.from({ length: n + 1 }, (_, j) => {
    const d = far[far.length - 1] * j / n
    while (i < P.length - 1 && far[i] < d) i++
    return mix(P[i - 1], P[i], clamp((d - far[i - 1]) / max(1e-6, far[i] - far[i - 1])))
  })
}
const strokeOf = (c, P) => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])) }
/** 2 本よりの刺繍糸 */
function thread(c, P, w = 3.3, a = 1) {
  if (a <= .01 || P.length < 2) return
  c.save(); c.globalAlpha *= a; c.lineCap = c.lineJoin = 'round'; strokeOf(c, P)
  for (const [colour, k] of [['#17427f', 1.25], ['#4f97f2', .95]]) { c.strokeStyle = colour; c.lineWidth = w * k; c.stroke() }
  c.strokeStyle = '#b9dcff'; c.lineWidth = w * .36; c.setLineDash([w * .8, w * 1.05]); c.stroke(); c.restore()
}

// ---- 図面の線
const HEX = [[400, 75], [595.83, 185.42], [595.83, 406.25], [400, 516.67], [204.17, 406.25], [204.17, 185.42]]
const hexagon = (c, k) => { c.beginPath(); HEX.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](HEART[0] + (x - HEART[0]) * k, HEART[1] + (y - HEART[1]) * k)); c.closePath() }
function draft(c, t, day) {
  const gone = 1 - S(t, .40, .54)
  if (t < .012 || gone <= 0) return
  const ink = a => `rgba(${day ? '38,86,176' : '206,226,255'},${a * gone})`
  const run = (P, from, to, w, a, dash) => {
    const k = out(ramp(t, from, to))
    if (k <= 0) return
    const line = resample(P, 48).slice(0, max(2, Math.ceil(48 * k) + 1))
    strokeOf(c, line); c.setLineDash(dash ?? []); c.lineWidth = w; c.strokeStyle = ink(a); c.stroke()
  }
  const arc = (x, y, r, from, to, w, a, turn = -PI / 2) => { const k = out(ramp(t, from, to)); if (k <= 0) return; c.beginPath(); c.arc(x, y, r, turn, turn + TAU * k); c.setLineDash([]); c.lineWidth = w; c.strokeStyle = ink(a); c.stroke() }
  c.save(); c.lineCap = 'round'
  // 六角形は、針といっしょに、上から左右へ
  for (const side of [1, -1]) run([HEX[0], ...(side > 0 ? HEX.slice(1, 4) : [HEX[5], HEX[4], HEX[3]])], .028, .172, 3.2, .95)
  run([[400, 40], [400, 552]], .05, .16, 1.8, .62, [22, 6, 4, 6]); run([[150, 296], [650, 296]], .06, .17, 1.8, .62, [22, 6, 4, 6])
  run([[165, 163], [635, 428]], .07, .18, 1.6, .42, [22, 6, 4, 6]); run([[635, 163], [165, 428]], .08, .19, 1.6, .42, [22, 6, 4, 6])
  arc(...HEART, 185, .06, .20, 1.9, .62); arc(...HEART, 111, .08, .21, 1.8, .5, PI / 2)
  PATTERN.forEach((P, i) => run(P, .105 + .012 * i, .235 + .012 * i, 3, .9, [10, 6]))
  // 字の高さをそろえる線と、字の骨
  for (const y of [556, 652]) run([[150, y], [650, y]], .13, .25, 1.7, .5)
  WORD.split('').forEach((ch, i) => LETTERS[ch].forEach(P => run(P, .17 + .02 * i, .28 + .02 * i, 2.4, .85)))
  run([[266, 684], [534, 684], [534, 730], [266, 730], [266, 684]], .20, .32, 1.8, .55)
  c.restore()
}

/** 木枠ごとの置き方。吊るした額のように、上を支えにして、わずかに揺れる */
function frame(t, L, w) {
  const calm = 1 - S(L, 0, .12), hit = BARS.reduce((sum, [, at], n) => sum + (n % 2 ? -1 : 1) * ring(t, at, .02, 110), 0)
  const r = calm * .009 * sin(w * 1.75) + .008 * hit - 2.3 * S(L, .16, .72), hang = 236 * (1 - S(L, .1, .3))
  return { gx: lerp(400 - sin(r) * hang, HUB[0], S(L, .1, .4)), gy: lerp(HEART[1] - hang * (1 - cos(r)), HUB[1], S(L, .1, .4)), gs: lerp(1, .20, S(L, .20, .68)) * (1 + .006 * hit), gr: r }
}
/** 木枠ごと、ゆっくり右と左へ向きを変える。手前にあるものほど、大きくずれて見える。明かりは、左上から右へ渡って、戻る */
function view(L, w) {
  const calm = (1 - S(L, 0, .12)) * S(w, 0, .5)
  return { sx: calm * .12 * sin(w * .93), sy: calm * .055 * sin(w * 1.31), lx: calm * (.62 - .62 * cos(w * .93 * 1.5)) , ly: calm * .22 * sin(w * 1.12) }
}
/** 頭の置き方。目が付くたびに、少し押されて沈む */
function head(t, L, w) {
  const calm = 1 - S(L, 0, .12), [yaw, pitch, roll] = look(w), e = w % TURN, p = back(ramp(t, ...PUFF), 2.1), v = view(L, w)
  const poke = EYE.reduce((sum, at) => sum + ring(t, at + .018, .022, 95), 0), breath = .007 * sin(w * 5.2) * calm
  return {
    hx: 5 * v.sx, hy: 5 * poke + 5 * v.sy, hw: lerp(.42, 1, p) + .03 * poke - breath * .6, hh: lerp(.30, 1, p) - .045 * poke + breath, hr: calm * roll,
    yaw: calm * yaw + v.sx, pitch: calm * (pitch - .26 * bump(e, ...FLIP)) + v.sy,
  }
}

/** 場面。carving のときは、色の代わりに面の向きを描く（線・影・糸は、向きを持たない） */
function compose(T, spr, img, t, now, carving) {
  const c = T.c, L = ramp(t, rest, 1), w = max(0, now - rest)
  /** 場所を軸にして、動かす・回す・伸ばす */
  const placed = (x, y, { dx = 0, dy = 0, r = 0, s = 1, sx = s, sy = s }, draw) => { if (sx <= .003 || sy <= .003) return; c.save(); c.translate(x + dx, y + dy); c.rotate(r); c.scale(sx, sy); c.translate(-x, -y); draw(); c.restore() }
  if (!carving) draft(c, t, T.light)
  const g = frame(t, L, w), h = head(t, L, w), v = view(L, w), live = T.shaded !== false && t >= rest && L < .12
  if (L < .7) {
    c.save(); c.globalAlpha = 1 - S(L, .58, .70)
    c.translate(g.gx, g.gy); c.rotate(g.gr); c.scale(g.gs, g.gs); c.translate(-HEART[0], -HEART[1])
    const spread = out(ramp(t, .215, .335)) * 1.05
    if (spread > .02) {
      c.save()
      if (spread < 1.05) { hexagon(c, spread); c.clip() }
      spr('cloth')
      if (!carving) {
        if (spread < 1.05) { hexagon(c, spread); c.lineWidth = 9; c.strokeStyle = 'rgba(150,195,255,.55)'; c.stroke() }
        c.globalCompositeOperation = 'source-atop'; placed(400, 300, { dx: 24 * v.lx * -.35, dy: 0 }, () => spr('sHoop', .62 * S(t, .22, .30)))
      }
      c.restore()
    }
    c.save(); c.translate(9 * v.sx, 9 * v.sy)
    for (const [i, at] of BARS) {
      const k = ramp(t, at - .092, at), a = PI * (i / 3 - 1 / 3), off = 300 * (1 - k ** 2.1) + 5 * max(0, ring(t, at, .016, 120)), [x, y] = [HEART[0] + 180 * cos(a), HEART[1] + 180 * sin(a)]
      if (k > 0) placed(x, y, { dx: cos(a) * off, dy: sin(a) * off, r: (i % 2 ? 1 : -1) * .9 * (1 - k ** 1.6) }, () => spr('bar' + i, S(k, 0, .2)))
    }
    { const k = ramp(t, .312, .368), drop = 150 * (1 - k ** 2) + 7 * max(0, ring(t, .368, .018, 110)); if (k > 0) placed(402, 66, { dx: 4 * v.sx, dy: -drop, r: .25 * (1 - k) }, () => spr('clamp', S(k, 0, .3))) }
    c.restore()
    ears(c, spr, placed, t, L, w, h, v, carving)
    const ha = S(t, PUFF[0], PUFF[0] + .022)
    placed(...NECK, { dx: h.hx, dy: h.hy, r: h.hr, sx: h.hw, sy: h.hh }, () => { spr('head', ha); eyes(c, spr, t, carving) })
    const tied = S(t, KNOT - .012, KNOT)
    if (tied > 0) {
      if (live) { c.restore(); c.save(); c.translate(-ASIDE[0], ASIDE[1]); c.transform(0, -1, 1, 0, 0, 0) }
      if (!carving && !live) { c.save(); c.globalCompositeOperation = 'source-atop'; spr('sBow', .55 * tied); c.restore() }
      c.save(); if (live) { c.beginPath(); c.rect(...TIE); c.clip() }
      c.globalAlpha *= tied; c.translate(52 * v.sx, 52 * v.sy); bow(c, spr, t, w, 1 - S(L, 0, .12)); c.restore()
    }
    c.restore()
  }
  letters(c, spr, img, placed, t, L, w, v)
  label(c, spr, placed, t, L, w, v, carving)
  if (L > .54) button(c, spr, placed, L)
  sewing(c, spr, t, L, w, carving)
  return { live: live ? 1 : 0, ...g, ...h, ...v }
}

export function paint(T, t, now) {
  const c = T.c, img = T.maps.sheet, u = c.canvas.width / 800
  if (!img || t < .004) return
  c.setTransform(u, 0, 0, u, 0, 0)
  compose(T, sprites(c, img, table), img, t, now, false)
}

/** 整った姿を、うさぎ・布を張った木枠・名前に分けて描く。飛んでくるうさぎのまわりに、木枠と名前を組み立てるため（lib/passage/hare.ts） */
const PARTS = { hare: /^(ear|head|btn|x\d|loop|knot)/, hoop: /^(cloth|bar|clamp)/, name: /^([ft][SORA]$|tag|stitch|needle)/ }
export function part(c, img, name) {
  const u = c.canvas.width / 800, spr = sprites(c, img, table)
  c.setTransform(u, 0, 0, u, 0, 0)
  compose({ c, shaded: false }, (key, ...how) => { if (PARTS[name].test(key)) spr(key, ...how) }, img, rest, rest, name !== 'name')
}

// ---- 面の向き。白黒 2 枚を、赤（左右）と緑（上下）に分けて 1 枚にし、青につやの強さを書く。形は色の絵から借りる
const GLOSS = { bar: .30, cloth: .05, clamp: .95, head: .16, earL: .16, earR: .16, btn: 1, x1: .4, x2: .4, loop: .72, knot: .72, t: .62, f: .05, tag: .18, needle: 1, stitch: .4 }
let carved
function relievo({ sheet, bumps }) {
  if (carved?.from === bumps) return carved.sheet
  const { width: w, height: h } = sheet
  const one = (row, colour) => { const o = new OffscreenCanvas(w, h), x = o.getContext('2d'); x.drawImage(bumps, 0, bumps.height / 2 * row, bumps.width, bumps.height / 2, 0, 0, w, h); x.globalCompositeOperation = 'multiply'; x.fillStyle = colour; x.fillRect(0, 0, w, h); return o }
  const all = one(0, '#f00'), x = all.getContext('2d')
  x.globalCompositeOperation = 'lighter'; x.drawImage(one(1, '#0f0'), 0, 0)
  for (const key in table) { const [X, Y, W, H] = table[key]; x.fillStyle = `rgb(0,0,${Math.round(255 * (GLOSS[key] ?? GLOSS[key.slice(0, -1)] ?? 0))})`; x.fillRect(X, Y, W, H) }
  x.globalCompositeOperation = 'destination-in'; x.drawImage(sheet, 0, 0)
  // 毛先は透けているので、重ねて濃くする。そうしないと、毛先だけ明かりが変わらず、白いふちが残る
  x.globalCompositeOperation = 'source-over'; x.drawImage(all, 0, 0); x.drawImage(all, 0, 0)
  carved = { from: bumps, sheet: all }
  return all
}
export function relief(T, t, now) {
  const c = T.c, u = c.canvas.width / 800
  if (!T.maps.bumps) return
  const img = relievo(T.maps), P = (c.setTransform(u, 0, 0, u, 0, 0), compose(T, sprites(c, img, table), img, t, now, true))
  c.setTransform(u, 0, 0, u, 0, 0)
  Object.entries(DIALS).forEach(([name, [lo, hi]], i) => {
    const v = Math.round(clamp((P[name] - lo) / (hi - lo)) * 65535)
    c.fillStyle = `rgb(${v >> 8},${v & 255},0)`; c.fillRect(DIAL * i, 0, DIAL, DIAL)
  })
}

/** 耳は、はじめ上へ立ち、重みで垂れて、はずむ。頭が回ると、少し遅れてついていく。落ちる影は、布と木枠の上だけ */
function ears(c, spr, placed, t, L, w, h, v, carving) {
  const calm = 1 - S(L, 0, .12), lag = look(w - .07), swing = look(w), e = w % TURN
  const p = back(ramp(t, PUFF[0] + .012, PUFF[1] + .012), 1.6), fall = ramp(t, .372, .448), flop = 2.35 * (1 - fall ** 2.2)
  const both = ['L', 'R'].map((n, i) => {
    const side = i ? -1 : 1, twitch = .30 * bump(e, 2.10 + .62 * i, 2.26 + .62 * i) + .16 * bump(e, ...FLIP)
    const r = side * (flop + .34 * ring(t, .448, .035, 62)) + calm * (1.1 * (lag[0] - swing[0]) + side * (twitch + .016 * sin(w * 2.6 + i)) + .16 * swing[2])
    return { n, x: i ? 458 : 342, pose: { dx: calm * 9 * swing[0] + 22 * v.sx, dy: calm * 7 * swing[1] + 22 * v.sy + h.hy * .4, r, s: lerp(.35, 1, p) } }
  })
  const a = S(t, PUFF[0], PUFF[0] + .025)
  // 影は、明かりと反対の側へ動く
  const cast = pose => ({ ...pose, dx: pose.dx - 9 * v.lx, dy: pose.dy + 5 * v.ly })
  if (!carving) {
    c.save(); c.globalCompositeOperation = 'source-atop'
    for (const { n, x, pose } of both) placed(x, 221, cast(pose), () => spr('sEar' + n, .62 * a))
    c.restore()
  }
  for (const { n, x, pose } of both) placed(x, 221, pose, () => spr('ear' + n, a))
  if (carving) return
  c.save(); c.globalCompositeOperation = 'source-atop'
  placed(...NECK, cast({ dx: h.hx, dy: h.hy, sx: h.hw, sy: h.hh, r: h.hr }), () => spr('sHead', .60 * a))
  c.restore()
}

function letters(c, spr, img, placed, t, L, w, v) {
  const e = w % TURN, calm = 1 - S(L, 0, .12)
  const poses = WORD.split('').map((ch, i) => {
    const [, , , , x, y, W, H] = table['f' + ch], X = x + W / 2, Y = y + H / 2, k = S(L, .22 + .025 * (3 - i), .56 + .025 * (3 - i)), hop = calm * bump(e, HOP[0] + .07 * i, HOP[0] + .07 * i + .19)
    const pop = back(ramp(t, FELT(i), FELT(i) + .062), 2)
    return { ch, i, X, Y, pose: { dx: (HUB[0] - X) * k + 3 * v.sx, dy: (HUB[1] - Y) * k - 9 * hop, r: -2.6 * k + .035 * hop * (i % 2 ? 1 : -1) + .5 * (1 - min(1, pop)), sx: pop * lerp(1, .12, k) * (1 - .03 * hop), sy: pop * lerp(1, .12, k) * (1 + .05 * hop) }, sewn: L > 0 ? 1 - ramp(L, .02 + .045 * (3 - i), .15 + .045 * (3 - i)) : ramp(t, SEW(i), SEW(i) + SEWS), a: 1 - S(L, .52, .62) }
  })
  c.save()
  for (const { ch, X, Y, pose, a } of poses) { c.globalAlpha = a; placed(X, Y, pose, () => spr('f' + ch)) }
  c.restore()
  const half = poses.filter(q => q.sewn > 0 && q.sewn < 1), done = poses.filter(q => q.sewn >= 1)
  c.save()
  for (const { ch, X, Y, pose, a } of done) { c.globalAlpha = a; placed(X, Y, { ...pose, dx: pose.dx + 13 * v.sx, dy: pose.dy + 13 * v.sy }, () => spr('t' + ch)) }
  c.restore()
  // 縫っている途中の字は、筆順のとおりに見せていく
  if (half.length) through(c, x => {
    x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 34; x.strokeStyle = '#000'
    for (const { ch, sewn } of half) {
      const long = LETTERS[ch].map(P => P.reduce((sum, p, i) => i ? sum + hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0, 0)), all = long.reduce((a, b) => a + b, 0)
      let left = sewn * all
      LETTERS[ch].forEach((P, i) => { if (left <= 0) return; strokeOf(x, P); x.setLineDash([min(left, long[i]), 4000]); x.stroke(); left -= long[i] })
    }
    x.setLineDash([])
  }, x => { const one = sprites(x, img, table); half.forEach(({ ch }) => one('t' + ch)) })
}

/** 織標は、巻いた端から転がって広がる。左のなみ縫いは、そのあと 1 目ずつ */
function label(c, spr, placed, t, L, w, v, carving) {
  const k = L > 0 ? 1 - S(L, .03, .24) : S(t, ...ROLL), a = 1 - S(L, .20, .26)
  if (k > 0 && a > 0) {
    c.save(); c.globalAlpha = a
    placed(400, 707, { dx: 6 * v.sx, r: .004 * sin(w * 2.2) }, () => {
      const edge = 262 + 278 * k
      c.save(); c.beginPath(); c.rect(250, 660, edge - 250, 100); c.clip(); spr('tag'); c.restore()
      if (k < 1 && !carving) { const r = 3 + 9 * (1 - k); c.fillStyle = lin(c, edge - r, 0, edge + r, 0, [0, '#b9ad93'], [.35, '#fbf5e6'], [.7, '#d8cdb4'], [1, '#8d8169']); c.beginPath(); c.roundRect(edge - r, 682 - r * .3, r * 2, 50 + r * .6, r * .7); c.fill() }
    })
    c.restore()
  }
  const sewn = L > 0 ? 1 - S(L, .10, .26) : ramp(t, .575, .650)
  if (sewn > 0) { const n = Math.ceil(sewn * 4 - 1e-6); c.save(); c.beginPath(); c.rect(262 - 24.5 * n, 690, 24.5 * n + 4, 34); c.clip(); spr('stitch'); c.restore() }
}

/** 最後に残るボタン。糸が巻き付いて、針が刺さっている */
function button(c, spr, placed, L) {
  const s = back(ramp(L, .56, .74), 1.7) * 2.25, r = -1.9 * (1 - S(L, .56, .92))
  placed(...HUB, { dx: 0, dy: 0, s, r }, () => { c.save(); c.translate(HUB[0] - 360.4, HUB[1] - 295.8); spr('btnL'); spr('x1L'); spr('x2L'); c.restore() })
}

function sewing(c, spr, t, L, w, carving) {
  const q = needle(t, L, w), show = S(t, .006, .03), stuck = S(L, .72, .84)
  const needleAt = a => { c.save(); c.globalAlpha *= a; c.translate(q.x, q.y); c.rotate(q.a - REST.a); const s = 1 + .30 * stuck; c.scale(s, s); c.translate(-REST.x, -REST.y); spr('needle'); c.restore() }
  if (carving) { needleAt(L > 0 ? 1 - stuck : show); return }
  if (L > 0) {
    const live = slack(needle(rest, 0, w), w), k = S(L, 0, .10), span = lerp(.05, .40, S(L, .02, .45))
    const trail = Array.from({ length: LINKS * 3 + 1 }, (_, i) => winding(max(.001, L - .02 - span * i / (LINKS * 3)), L))
    const E = eyelet(q)
    // 締まりながら、糸はうさぎと木枠に巻き付く
    if (k < 1) thread(c, resample(trail, LINKS).map((p, i) => mix(live[i], p, k)))
    else thread(c, [mix(E, trail[0], stuck), ...trail])
    if (stuck < 1) { needleAt(1 - stuck); loose(c, q, w, 1 - S(L, 0, .06)) }
    return
  }
  const live = slack(q, w)
  if (t < rest) {
    const settle = S(t, .612, LANDS + .014), long = .092 * S(t, .02, .12)
    const flying = Array.from({ length: LINKS + 1 }, (_, i) => i ? along(max(0, t - .012 - long * i / LINKS)) : eyelet(q))
    thread(c, flying.map((p, i) => mix(p, live[i], settle)), 3.3, show)
  } else thread(c, live)
  needleAt(show)
  loose(c, q, w, S(t, LANDS - .01, rest))
}
/** 針穴から先に余った、短い糸の端 */
function loose(c, q, w, a) {
  if (a <= .01) return
  const [x, y] = eyelet(q), s = 1.6 * sin(w * 2.7 + 1)
  thread(c, sample([[x, y], [x + 9, y - 8], [x + 24, y - 11 + s], [x + 35, y - 2 + s], [x + 30, y + 9 + s], [x + 18, y + 9]], 7).map(p => [p[0], p[1]]), 3, a)
}

/** ボタンが降ってきて、頭に押し付けられ、✕ が 1 針ずつ縫われる */
function eyes(c, spr, t, carving) {
  ;[['L', 360.4], ['R', 439.6]].forEach(([n, x], i) => {
    const y = 295.8, k = ramp(t, EYE[i] - .034, EYE[i] + .018)
    if (k <= 0) return
    if (!carving) { c.save(); c.translate(x + 2, y + 4); c.scale(.27, .28); c.translate(-406, -315); spr('sHead', .55 * k); c.restore() }
    const s = lerp(2.6, 1, k ** 1.8)
    c.save(); c.translate(x, y - 46 * (1 - k)); c.scale(s, s); c.translate(-x, -y); spr('btn' + n, S(k, 0, .35))
    ;[1, 2].forEach(j => {
      const q = ramp(t, EYE[i] + .012 + .02 * j, EYE[i] + .036 + .02 * j)
      if (q <= 0) return
      c.save(); c.translate(x, y); c.rotate(j === 1 ? -PI / 4 : PI / 4); c.beginPath(); c.rect(-34, -34, 68 * q, 68); c.restore(); c.save(); c.clip(); spr('x' + j + n); c.restore()
    })
    c.restore()
  })
}
/** リボン：結び目から、左右の輪が開く */
function bow(c, spr, t, w, calm) {
  const open = [0, 1].map(i => back(ramp(t, KNOT + .008 + .012 * i, KNOT + .075 + .012 * i), 2.4)), flap = calm * .03 * sin(w * 2.6)
  c.save(); c.translate(400, 408); c.rotate(calm * .02 * sin(w * 1.75 + .6))
  ;['L', 'R'].forEach((n, i) => { c.save(); c.scale(max(.02, open[i]), lerp(.55, 1, min(1, open[i])) + (i ? -1 : 1) * flap); c.rotate((i ? 1 : -1) * flap); c.translate(-400, -408); spr('loop' + n); c.restore() })
  const s = back(ramp(t, KNOT - .012, KNOT + .03), 2); c.scale(s, s); c.translate(-400, -408); spr('knot'); c.restore()
}
