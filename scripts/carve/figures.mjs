/** 板に彫る人と物：小舟に乗った父と子、帆のない舟、波、山と松、印の絵。どれも、右を向いた形で書く */
import { BAND, FLAT, TUBE, clamp, curled, curve, measured, mix, move, noise, ring, step, straight } from './board.mjs';

const ROUND = t => Math.sqrt(Math.max(0, 1 - Math.abs(t) ** 3));

/** 部品を置く所（x, y, 大きさ, 向き）を決めて、線とかたまりを、その場所へ移して彫る道具を返す */
export function chisel(board, { x = 0, y = 0, size = 1, flip = 1, turn = 0, level = 0 } = {}) {
  const place = { x, y, size, flip, turn }, S = v => v * size;
  const scaled = o => ({ ...o, high: S(o.high ?? 0.5), gap: S(o.gap ?? 0.2), level: level + S(o.level ?? 0), ...(o.puff ? { puff: S(o.puff) } : {}) });
  return {
    line: (points, o = {}) => board.ribbon(move(curve(points, { wide: o.wide ?? 1, gap: 0.05 }), place), scaled({ shape: ROUND, caps: true, ...o })),
    stick: (points, o = {}) => board.ribbon(move(straight(points, { wide: o.wide ?? 1 }), place), scaled({ shape: ROUND, caps: true, ...o })),
    curl: (points, r, turns, hand, o = {}) => board.ribbon(move(curled(points, r, turns, hand, { wide: o.wide ?? 1, tip: o.tip ?? 0.3, gap: 0.05 }), place), scaled({ shape: ROUND, caps: true, ...o })),
    mass: (points, o = {}) => board.solid(move(curve(points, { closed: true, gap: 0.05 }), place), scaled({ puff: 0.6, ...o })),
    block: (points, o = {}) => board.solid(move(straight(points, { closed: true }), place), scaled({ puff: 0.25, ...o })),
    disc: (cx, cy, r, o = {}) => board.solid(move(ring(cx, cy, r, 1, o.ry ?? r), place), scaled({ puff: r, ...o })),
    hoop: (cx, cy, r, o = {}) => board.ribbon(move(ring(cx, cy, r, o.wide ?? 0.3), place), scaled({ shape: ROUND, ...o })),
    cut: (points, o = {}) => board.incise(move(curve(points, { wide: o.wide ?? 0.14, gap: 0.05 }), place), { ...o, deep: S(o.deep ?? 0.12) }),
    score: (points, o = {}) => board.incise(move(straight(points, { wide: o.wide ?? 0.14 }), place), { ...o, deep: S(o.deep ?? 0.12) }),
  };
}

/** 垂れ耳のうさぎの頭（横顔）。頭の真ん中が (cx, cy)、半径 r */
export function rabbit(c, cx, cy, r, { stripe, beard, back = 1 } = {}) {
  const q = (points) => points.map(([a, b, w]) => [cx + a * r, cy + b * r, ...(w ? [w * r] : [])]);
  // 奥の耳
  c.line(q([[0.0, -0.85, 0.5], [-0.75 * back, -1.15, 0.72], [-1.45 * back, -0.5, 0.86], [-1.75 * back, 0.65, 0.80], [-1.7 * back, 1.5, 0.2]]), { high: 0.34, gap: 0.12 });
  c.mass(q([[-0.95, 0.05], [-0.72, -0.72], [0, -1], [0.72, -0.78], [1.12, -0.12], [1.22, 0.32], [0.86, 0.72], [0.1, 0.92], [-0.66, 0.76]]), { high: 0.62, puff: 0.75 * r, gap: 0.14, level: 0.12 });
  if (stripe) c.cut(q([[0.92, -0.62], [0.50, -0.30], [0.05, -0.36], [-0.5, -0.05], [-0.85, 0.45]]), { wide: 0.30 * r, deep: 0.05, red: 1 });
  if (beard) {
    // ひげ：1 つのかたまりに、房の筋を彫る
    c.mass(q([[1.24, 0.30], [1.22, 0.86], [1.02, 1.62], [0.62, 2.20], [0.34, 1.72], [0.02, 1.36], [-0.34, 0.86], [0.30, 0.62], [0.80, 0.52]]), { high: 0.52, puff: 0.5 * r, gap: 0.12, level: 0.26 });
    for (const [u, v, x2, y2] of [[1.04, 0.62, 0.86, 1.62], [0.78, 0.72, 0.62, 1.86], [0.50, 0.78, 0.36, 1.50], [0.20, 0.82, 0.08, 1.22]]) c.cut(q([[u, v], [(u + x2) / 2 + 0.05, (v + y2) / 2], [x2, y2]]), { wide: 0.085 * r, deep: 0.14 });
    c.line(q([[1.28, 0.34, 0.16], [0.92, 0.42, 0.30], [0.48, 0.66, 0.10]]), { high: 0.16, level: 0.74, gap: 0.06 });
  }
  // 手前の耳：頭のてっぺんから、後ろへ長く垂れる
  c.line(q([[0.10, -0.80, 0.45], [-0.55 * back, -0.88, 0.80], [-1.12 * back, -0.08, 0.98], [-1.28 * back, 1.05, 0.92], [-1.12 * back, 2.0, 0.22]]), { high: 0.46, gap: 0.14, level: 0.22, skin(s, t, w, o) { o.h -= 0.10 * r * Math.exp(-((t / 0.42) ** 4)); } });
  // ボタンの目
  c.hoop(cx + 0.58 * r, cy - 0.06 * r, 0.23 * r, { wide: 0.14 * r, high: 0.16, level: 0.60, gap: 0.05 });
  c.cut([[cx + 0.50 * r, cy - 0.06 * r], [cx + 0.66 * r, cy - 0.06 * r]], { wide: 0.13 * r, deep: 0.18 });
}

/** 父の背中の斧。飛んでいくので、別の板に彫って、父の下に敷く。原点は、舟と同じ */
export function hatchet(board, place) {
  const c = chisel(board, place);
  c.stick([[-7.9, -11.2, 0.42], [-3.2, -3.4, 0.40]], { high: 0.34, gap: 0.14 });
  // 刃：下へひげのように伸びる
  c.mass([[-8.9, -12.9], [-7.4, -12.7], [-6.9, -11.4], [-7.7, -10.5], [-9.0, -10.3], [-9.6, -9.2], [-10.0, -7.7], [-11.4, -8.6], [-12.3, -10.4], [-12.4, -12.4], [-11.6, -14.2], [-10.6, -13.3]], { high: 0.55, puff: 0.6, gap: 0.2, skin(x, y, e, o) { const k = place.size ?? 1; if (e < 0.20 * k && (x - place.x) / k * (place.flip ?? 1) < -9.8) o.gold = 0.85; } });
  c.curl([[-7.9, -11.5, 0.18], [-9.2, -11.9, 0.24], [-10.2, -11.5, 0.24]], 0.52, 1.1, -1, { high: 0.12, level: 0.52, gap: 0.05, glow: 1 });
  c.disc(-8.0, -11.5, 0.42, { high: 0.2, level: 0.5, gap: 0.06, gold: 0.9 });
}

/** 舟の上の父と子。舟の真ん中の水の線が原点。長さは 18 ほど。父の斧は、hatchet で別に彫る */
export function voyage(board, place) {
  const c = chisel(board, place);
  // 父：がっしりした背中・毛皮の肩当て。櫂をこぐ
  c.mass([[-5.9, -7.2], [-4.6, -8.2], [-2.6, -8.3], [-1.1, -7.3], [-0.7, -5.2], [-1.1, -2.6], [-1.6, -0.6], [-5.2, -0.6], [-6.0, -3.0], [-6.3, -5.4]], { high: 0.95, puff: 1.3, gap: 0.22 });
  c.cut([[-1.4, -6.8], [-2.8, -5.4], [-3.0, -3.0], [-2.4, -1.0]], { wide: 0.5, deep: 0.05, red: 1 });
  // 帯と、腰の布
  c.line([[-6.0, -2.3, 0.8], [-3.6, -1.9, 0.9], [-1.0, -2.4, 0.8]], { high: 0.3, level: 0.75, gap: 0.12, red: 0.75, shape: BAND });
  // 毛皮：ぎざぎざの房を重ねる
  for (const [x, y, a] of [[-5.6, -7.5, 2.5], [-4.8, -8.1, 2.1], [-3.8, -8.3, 1.8], [-5.9, -6.5, 2.7], [-5.0, -7.0, 2.3], [-4.0, -7.3, 1.9], [-3.0, -7.6, 1.6]]) c.line([[x + 0.5, y, 0.75], [x + Math.cos(a) * 0.9, y + Math.sin(a) * 0.9, 0.62], [x + Math.cos(a) * 1.9, y + Math.sin(a) * 1.9, 0.08]], { high: 0.42, level: 0.72, gap: 0.10 });
  // 櫂と、こぐ腕
  c.stick([[1.6, -7.2, 0.36], [-1.6, 2.2, 0.36]], { high: 0.4, level: 0.72, gap: 0.12 });
  c.mass([[-1.5, 1.6], [-0.9, 1.8], [-1.5, 4.2], [-2.6, 4.6], [-2.9, 3.6]], { high: 0.45, puff: 0.4, level: 0.35, gap: 0.12 });
  c.line([[-2.8, -6.6, 1.5], [-1.0, -5.0, 1.35], [0.9, -5.4, 0.9]], { high: 0.72, level: 0.62, gap: 0.18 });
  c.disc(1.0, -5.45, 0.62, { high: 0.5, level: 0.95, puff: 0.6, gap: 0.1 });
  rabbit(c, -1.9, -9.7, 1.5, { stripe: true, beard: true });
  // 子：立ち上がって、蛇を指さす。背中に弓と矢筒
  c.stick([[3.4, -6.6, 0.95], [4.1, -3.4, 0.8]], { high: 0.42, gap: 0.12, skin(s, t, w, o) { o.red = s < 0.7 ? 0.8 : 0; } });
  for (const dx of [-0.26, 0.02, 0.3]) c.stick([[3.25 + dx, -7.6, 0.16], [3.45 + dx, -6.5, 0.14]], { high: 0.26, gap: 0.05 });
  c.mass([[4.2, -5.2], [5.0, -5.8], [5.9, -5.2], [6.2, -3.4], [6.3, -0.5], [4.0, -0.5], [3.9, -3.0]], { high: 0.7, puff: 0.8, gap: 0.16 });
  c.line([[3.7, -2.6, 0.5], [5.0, -2.3, 0.55], [6.3, -2.7, 0.5]], { high: 0.2, level: 0.5, gap: 0.08, gold: 0.8 });
  c.line([[5.1, -4.9, 0.78], [6.6, -5.9, 0.66], [8.3, -7.3, 0.42]], { high: 0.46, level: 0.45, gap: 0.12 });
  c.line([[3.2, -7.6, 0.10], [2.3, -5.4, 0.30], [2.4, -3.2, 0.32], [3.6, -1.2, 0.10]], { high: 0.3, gap: 0.08 });
  rabbit(c, 5.35, -7.1, 1.18);
  // 舟：船べりの帯と、重なる板。へさきは高く反って、うずを巻き、灯りを下げる
  c.mass([[-9.6, -1.9], [-6.6, -0.6], [0, -0.1], [6.2, -0.7], [9.2, -2.6], [8.4, 0.2], [5.6, 2.0], [0, 2.7], [-5.6, 2.2], [-8.6, 0.6]], { high: 0.95, puff: 1.6, gap: 0.3, level: 0.25 });
  for (const [a, b] of [[0.55, 0.9], [1.35, 0.8]]) c.cut([[-8.6, -1.6 + a * 1.3], [-5.4, -0.3 + a], [0, 0.2 + a], [5.0, -0.3 + a], [8.2, -1.9 + a * 1.4]], { wide: 0.16, deep: 0.16 * b });
  c.line([[-10.4, -3.4, 0.5], [-9.2, -2.0, 0.85], [-6.4, -0.85, 0.95], [0, -0.35, 1.0], [6.0, -0.95, 0.95], [8.6, -2.6, 0.9]], { high: 0.42, level: 0.85, gap: 0.14, shape: BAND, gold: 0.55 });
  c.curl([[7.4, -1.9, 0.9], [9.2, -3.6, 1.0], [10.2, -6.0, 0.95], [10.6, -8.2, 0.8]], 0.95, 1.1, 1, { high: 0.62, level: 0.75, gap: 0.18, shape: BAND });
  c.curl([[-8.4, -1.6, 0.8], [-10.0, -3.4, 0.85], [-10.8, -5.4, 0.7]], 0.75, 1.0, -1, { high: 0.5, level: 0.6, gap: 0.16 });
  c.stick([[12.3, -7.4, 0.12], [12.3, -6.4, 0.12]], { high: 0.2, gap: 0.05 });
  c.block([[11.6, -6.4], [13.0, -6.4], [13.3, -4.5], [11.3, -4.5]], { high: 0.45, puff: 0.3, gap: 0.14, gold: 0.9 });
  c.block([[11.85, -6.1], [12.75, -6.1], [12.95, -4.8], [11.65, -4.8]], { high: 0.1, level: 0.42, puff: 0.2, gap: 0.05, glow: 0, gold: 1 });
  // 船べりの丸い盾
  for (const x of [-4.4, -1.2, 2.0]) {
    c.disc(x, 0.9, 1.08, { high: 0.42, level: 0.95, puff: 0.7, gap: 0.14, red: x === -1.2 ? 0 : 0.8 });
    c.hoop(x, 0.9, 0.98, { wide: 0.24, high: 0.22, level: 1.12, gap: 0.05 });
    c.disc(x, 0.9, 0.34, { high: 0.3, level: 1.32, gap: 0.06, gold: 0.9 });
  }
}

/** 巻き波の列。left から right まで、start の大きさから少しずつ育つ */
export function waves(board, y, left, right, pitch, tall, { shift = 0, level = 0, high = 0.62, fade = 6, gold = 0 } = {}) {
  for (let x = left + shift * pitch; x < right; x += pitch) {
    const grow = clamp(step(left - pitch * 0.4, left + fade, x) * step(right + pitch * 0.5, right - fade, x) + 0.001);
    if (grow < 0.12) continue;
    const a = pitch * grow, h = tall * grow;
    const c = chisel(board, { x, y, level });
    // 盛り上がる背から、先が前へ巻きこむ
    c.curl([[-a * 0.92, h * 0.16, 0.10 * a], [-a * 0.52, h * 0.02, 0.26 * a], [-a * 0.16, -h * 0.40, 0.32 * a], [a * 0.10, -h * 0.86, 0.26 * a]], h * 0.34, 1.02, 1, { high, gap: 0.24, tip: 0.35, gold });
    c.cut([[-a * 0.60, h * 0.05], [-a * 0.24, -h * 0.25], [a * 0.02, -h * 0.66]], { wide: 0.055 * a, deep: 0.16 });
  }
}

/** とがった山。右の面に、斜めの彫り筋。頂に雪 */
export function mountain(board, x, y, wide, tall, { level = 0, high = 0.5, snow = true, seed = 1, gold = 0 } = {}) {
  const n = k => noise(k * 1.7 + seed * 3.1, seed * 7.7, seed) * 0.05;
  const top = [x + wide * 0.04, y - tall];
  const left = [0.80, 0.56, 0.32].map((k, i) => [x - wide * 0.5 * (1 - k) - wide * 0.02 + n(i) * wide, y - tall * k * (0.96 + n(i + 4))]).reverse();
  const right = [0.32, 0.56, 0.80].map((k, i) => [x + wide * 0.5 * (1 - k) + wide * 0.04 + n(i + 9) * wide, y - tall * k * (0.96 + n(i + 13))]).reverse();
  board.solid(straight([top, ...right, [x + wide * 0.54, y], [x - wide * 0.5, y], ...left], { closed: true }), {
    high, level, puff: 0.9, gap: 0.3, gold,
    skin(px, py, e, o) {
      // 日の当たる左の面は平ら、影の右の面は段々に彫る
      const ridge = top[0] + (py - top[1]) * 0.10 * Math.sin(py * 0.9 + seed), down = (py - top[1]) / tall;
      if (px > ridge) { const v = (py - top[1]) * 1.15 + (px - ridge) * 0.72; o.h -= 0.05 + 0.20 * (v - Math.floor(v)) * step(0, 0.5, e); }
      if (snow && down < 0.36 + 0.10 * Math.sin(px * 2.6 + seed) + 0.05 * Math.sin(px * 5.3)) { o.h += 0.12; }
    },
  });
}

/** 松。段になった枝 */
export function pine(board, x, y, tall, { level = 0, high = 0.42 } = {}) {
  const c = chisel(board, { x, y, size: tall / 6, level });
  c.stick([[0, 0.2, 0.42], [0, -1.6, 0.3]], { high: 0.4 });
  for (let k = 0; k < 5; k++) {
    const h = -1.0 - k * 1.02, w = 1.75 - k * 0.31;
    c.block([[0, h - 1.45], [w * 0.55, h - 0.45], [w, h + 0.18], [w * 0.52, h - 0.02], [w * 0.2, h + 0.22], [-w * 0.2, h + 0.22], [-w * 0.52, h - 0.02], [-w, h + 0.18], [-w * 0.55, h - 0.45]], { high: high * 1.6, level: 0.10 + k * 0.05, puff: 0.5, gap: 0.12 });
  }
}
