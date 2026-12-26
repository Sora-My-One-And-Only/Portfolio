import { EMBLEMS, RUNES, trace } from './arcane-glyphs';
import { HUE, chance, drift, type Hand, type Pen, type Point } from './arcane-pen';

/**
 * 章の部品（data-ink）が、紙に頼む線の形。どれも、部品の四角（紙の上の長さ）を受け取って、ペンで書く。
 * いつ書くか・どこにあるかは arcane-notes.ts、色と太さの見せ方は arcane-ink.ts
 */

const { PI, sin, cos, min } = Math, TAU = PI * 2;
export interface Box { x: number; y: number; w: number; h: number }
/** size は 1 px の長さ、slot は指したときに動く組、own は同じ種類の中で何番目か、boxes は、同じ章の、種類ごとの 1 つ目の部品の場所 */
export type Draw = (pen: Pen, box: Box, size: number, hue: number, slot: number, own: number, boxes: Record<string, Box | undefined>) => void;
export const DRAWS: Record<string, Draw> = {
  // 題名の下：ひと息で引いて、終わりを巻く
  under(pen, { x, y, w, h }, size, hue) {
    const long = min(w * 1.18, w + 90 * size), top = y + h + 5 * size;
    const wave: Point[] = Array.from({ length: 46 }, (_, i) => { const t = i / 45; return [x - 8 * size + long * t, top + sin(t * 5.2 + 0.4) * 3.2 * size - t * 4 * size]; });
    const [ex, ey] = wave[45], curl: Point[] = Array.from({ length: 30 }, (_, i) => { const t = i / 29, a = PI / 2 - t * 5.4, r = (15 - 11.5 * t) * size; return [ex + cos(a) * r + t * 4 * size, ey - 15 * size - sin(-a) * r]; });
    pen.stroke([...wave, ...curl], { w: 5.2 * size, hue, nib: 0.5, from: 0.1, to: 0.62 });
    pen.stroke(wave.map(([u, v], i) => [u + 26 * size, v + (6 + 1.6 * sin(i * 0.2)) * size] as Point).slice(0, 38), { w: 1.3 * size, hue: HUE.gold, from: 0.34, to: 0.72 });
  },
  // 表の罫線
  rule(pen, { x, y, w, h }, size, hue, _slot, own) {
    pen.line(x, y + h, x + w, y + h - (chance(own) - 0.5) * 2 * size, { w: 1.3 * size, hue, from: 0.2 + 0.06 * own, to: 0.5 + 0.06 * own });
  },
  // 小さな陣。指すと、外の輪と文字が書き足される
  seal(pen, { x, y, w, h }, size, hue, slot, own) {
    const cx = x + w / 2, cy = y + h / 2, r = min(w, h) / 2, from = 0.16 + own * 0.1, to = from + 0.32, up = -PI / 2, hand: Hand = { w: 2.6 * size, hue, from, to };
    pen.arc(r * 0.8, up, up + TAU, { ...hand, w: 3.6 * size }, cx, cy);
    pen.arc(r * 0.745, up + 1, up + 1 + TAU, { ...hand, w: 1.1 * size }, cx, cy);
    SEALS[own % 4](pen, cx, cy, r * 0.74, { ...hand, from: from + 0.08, to: to + 0.2 }, size);
    const more = { hue, part: slot };
    pen.arc(r, up, up + TAU, { ...more, w: 2.8 * size, from: 0, to: 0.7 }, cx, cy);
    for (let i = 0; i < 18; i++) {
      const a = up + TAU * i / 18, t = 0.1 + 0.8 * i / 18;
      pen.shape(trace(RUNES[(i * 5 + own * 3) % 16], 0.9) as Point[][], cx + cos(a) * r * 0.9, cy + sin(a) * r * 0.9, r * 0.0125, a + PI / 2, { ...more, w: 1.7 * size, from: t, to: t + 0.1 });
    }
  },
  // 絵の囲み：少しはみ出して交わる、4 本の線
  frame(pen, { x, y, w, h }, size, hue, _slot, own) {
    const out = 9 * size, over = 15 * size, t = (i: number) => ({ from: 0.1 + own * 0.05 + i * 0.09, to: 0.28 + own * 0.05 + i * 0.09 });
    const [l, r, u, d] = [x - out, x + w + out, y - out, y + h + out];
    pen.line(l - over, u, r + over, u, { w: 2.6 * size, hue, ...t(0) });
    pen.line(r, u - over, r, d + over, { w: 2.2 * size, hue, ...t(1) });
    pen.line(r + over, d, l - over, d, { w: 2.6 * size, hue, ...t(2) });
    pen.line(l, d + over, l, u - over, { w: 2.2 * size, hue, ...t(3) });
  },
};

/** ボタン：2 本の線の間に書く。指すと、線の間に色がしみる */
DRAWS.button = (pen, { x, y, w, h }, size, hue, slot, own) => {
  const t = { from: 0.5 + own * 0.08, to: 0.8 + own * 0.08 }, out = 10 * size;
  pen.line(x - out, y + 1 * size, x + w + out, y - 1.5 * size, { w: 2.6 * size, hue, ...t });
  pen.line(x - out * 0.4, y + h, x + w + out * 1.4, y + h + 1 * size, { w: 1.5 * size, hue, ...t });
  pen.star(x + w + out * 1.5, y - 1.5 * size, 11 * size, 8 * size, 0, { hue: HUE.gold, part: slot, from: 0.1, to: 0.8 });
};
/** 小さな陣の中の絵：本・問いと答えの 2 つの輪・砂時計・羽根ペン。線だけで描く */
const SEALS: ((pen: Pen, x: number, y: number, r: number, hand: Hand, size: number) => void)[] = [
  (pen, x, y, r, hand, size) => {
    const at = (u: number, v: number): Point => [x + u * r, y + v * r], bow = (a: number, b: number, lift: number, v: number): Point[] => Array.from({ length: 14 }, (_, i) => { const t = i / 13; return at(a + (b - a) * t, v - lift * sin(t * PI * 0.62)); });
    for (const way of [-1, 1]) {
      pen.stroke(bow(0, 0.66 * way, 0.2, -0.3), hand);
      pen.stroke(bow(0, 0.66 * way, 0.2, 0.42), hand);
      pen.line(...at(0.66 * way, -0.486), ...at(0.66 * way, 0.234), hand);
      for (let k = 0; k < 4; k++) pen.stroke(bow(0.1 * way, 0.56 * way, 0.17, -0.14 + k * 0.13), { ...hand, w: 1.2 * size, hue: HUE.ink });
    }
    pen.line(...at(0, -0.3), ...at(0, 0.42), hand);
  },
  (pen, x, y, r, hand, size) => {
    pen.arc(r * 0.4, 0.6, 0.6 + TAU, hand, x - r * 0.24, y - r * 0.1);
    pen.arc(r * 0.4, 3.6, 3.6 + TAU, hand, x + r * 0.24, y + r * 0.1);
    const q: Point[] = Array.from({ length: 22 }, (_, i) => { const t = i / 21, a = PI + t * 4.4; return [x - r * 0.24 + cos(a) * r * 0.13, y - r * 0.2 + sin(a) * r * 0.13]; });
    pen.stroke([...q, [x - r * 0.24, y - r * 0.02], [x - r * 0.24, y + r * 0.06]], { ...hand, hue: HUE.ink });
    pen.dot(x - r * 0.24, y + r * 0.15, 5 * size, { ...hand, hue: HUE.ink });
    pen.star(x + r * 0.24, y + r * 0.1, r * 0.26, r * 0.19, PI / 2, { ...hand, hue: HUE.ink });
  },
  (pen, x, y, r, hand, size) => {
    const side = (way: number): Point[] => Array.from({ length: 30 }, (_, i) => { const t = i / 29 * 2 - 1, wide = 0.05 + 0.36 * Math.abs(t) ** 0.72; return [x + way * r * wide, y + t * r * 0.52]; });
    pen.stroke(side(-1), hand); pen.stroke(side(1), hand);
    for (const v of [-0.55, 0.55]) pen.line(x - r * 0.48, y + v * r, x + r * 0.48, y + v * r, { ...hand, w: 4 * size });
    pen.line(x, y - r * 0.12, x, y + r * 0.42, { ...hand, w: 1.4 * size, hue: HUE.ink });
    for (let k = 0; k < 7; k++) { const v = 0.2 + k * 0.045, half = 0.03 + k * 0.045; pen.line(x - r * half, y + r * v, x + r * half, y + r * v, { ...hand, w: 1.3 * size, hue: HUE.ink }); }
    for (let k = 0; k < 4; k++) { const v = -0.3 + k * 0.05, half = 0.24 - k * 0.055; pen.line(x - r * half, y + r * v, x + r * half, y + r * v, { ...hand, w: 1.3 * size, hue: HUE.ink }); }
  },
  (pen, x, y, r, hand, size) => {
    const spine: Point[] = Array.from({ length: 24 }, (_, i) => { const t = i / 23; return [x - r * 0.42 + r * 0.86 * t + r * 0.08 * sin(t * PI), y + r * 0.56 - r * 1.12 * t]; });
    pen.stroke(spine, hand);
    for (let k = 4; k < 23; k++) for (const way of [-1, 1]) {
      const [u, v] = spine[k], long = r * 0.3 * sin(min(1, (k - 3) / 20 * 1.12) * PI) ** 0.6, a = -0.92 + way * 1.05;
      pen.stroke([[u, v], [u + cos(a) * long * 0.6, v + sin(a) * long * 0.6], [u + cos(a - way * 0.35) * long, v + sin(a - way * 0.35) * long]], { ...hand, w: 1.5 * size, hue: k % 3 ? hand.hue : HUE.ink });
    }
    pen.stroke(Array.from({ length: 18 }, (_, i) => { const t = i / 17; return [x - r * 0.44 + r * 0.7 * t, y + r * 0.6 + r * 0.05 * drift(t * 6)] as Point; }), { ...hand, w: 1.6 * size, hue: HUE.ink });
  },
];
/** 元素の印。題名の頭に置く */
DRAWS.sign = (pen, { x, y, w, h }, size, hue) => {
  const cx = x + w / 2, cy = y + h / 2, r = min(w, h) / 2;
  pen.arc(r, 0, TAU, { w: 2.8 * size, hue, from: 0, to: 0.4 }, cx, cy);
  pen.arc(r * 0.89, 1, 1 + TAU, { w: 1.1 * size, hue: HUE.gold, from: 0.1, to: 0.5 }, cx, cy);
  pen.shape(trace(EMBLEMS[hue - HUE.fire], 5) as Point[][], cx, cy, r * 1.14 / 100, 0, { w: 2.6 * size, hue, from: 0.2, to: 0.7 });
};
/** 作品の輪の、回らない所：真上を指す星と、外の目もり、絵の上の飾り。回る所は arcane-dial.ts */
DRAWS.dial = (pen, { x, y, w, h }, size, hue) => {
  const cx = x + w / 2, cy = y + h / 2, r = w / 2, up = -PI / 2;
  pen.star(cx, cy - r * 1.0, r * 0.075, r * 0.05, up, { hue: HUE.gold, from: 0.55, to: 0.8 });
  // 絵の上：7 枚の花びらの輪の、上の端だけがのぞく
  for (let i = -2; i <= 2; i++) {
    const a = up + i * 0.36;
    pen.arc(r * 0.34, a - 1.05, a + 1.05, { w: 1.25 * size, hue, from: 0.42 + Math.abs(i) * 0.05, to: 0.7 + Math.abs(i) * 0.05 }, cx + cos(a) * r * 0.42, cy + sin(a) * r * 0.42);
  }
};
/** 作品の番号の、小さな輪。見た作品のものは、色がたまっていく */
DRAWS.pip = (pen, { x, y, w, h }, size, hue, slot, own) => {
  const cx = x + w / 2, cy = y + h / 2, r = min(w, h) / 2 - size, from = 0.5 + own * 0.06, a = own * 1.7;
  pen.arc(r, a, a + TAU, { w: 1.7 * size, hue, from, to: from + 0.2 }, cx, cy);
  pen.arc(r + 4 * size, a + 2, a + 2 + TAU, { w: 1.2 * size, hue: HUE.gold, part: slot, from: 0, to: 0.8 }, cx, cy);
};
/** 前へ・次への矢印。0 番目が左向き。指すと、もう 1 本、先へ伸びる */
DRAWS.arrow = (pen, { x, y, w, h }, size, hue, slot, own) => {
  const way = own % 2 ? 1 : -1, cx = x + w / 2, cy = y + h / 2, long = w * 0.34, tip = cx + way * long, from = 0.6, to = 0.85;
  const shaft: Point[] = Array.from({ length: 16 }, (_, i) => { const t = i / 15; return [cx - way * long * (1 - 2 * t), cy + sin(t * PI) * 3.5 * size]; });
  pen.stroke(shaft, { w: 2.6 * size, hue, from, to });
  for (const side of [-1, 1]) pen.stroke([[tip, cy], [tip - way * 7 * size, cy + side * 5 * size], [tip - way * 12 * size, cy + side * 7 * size]], { w: 2.2 * size, hue, from: to - 0.05, to: to + 0.1 });
  pen.star(tip + way * 13 * size, cy, 9 * size, 7 * size, 0, { hue: HUE.gold, part: slot, from: 0.1, to: 0.9 });
};
/** 絵。ふだんは何も引かない。指すと、まわりに金の線が 1 周する */
DRAWS.plate = (pen, { x, y, w, h }, size, _hue, slot) => {
  const o = 7 * size, k = 16 * size, more: Hand = { w: 2 * size, hue: HUE.gold, part: slot };
  const [l, r, u, d] = [x - o, x + w + o, y - o, y + h + o];
  pen.line(l - k, u, r + k, u, { ...more, from: 0, to: 0.4 });
  pen.line(r, u - k, r, d + k, { ...more, from: 0.2, to: 0.6 });
  pen.line(r + k, d, l - k, d, { ...more, from: 0.4, to: 0.8 });
  pen.line(l, d + k, l, u - k, { ...more, from: 0.6, to: 1 });
};
/** 連絡先のアドレスの下の線。風に引かれて、終わりが 2 すじにほどける */
DRAWS.address = (pen, { x, y, w, h }, size, hue, slot) => {
  const top = y + h + 4 * size, wave = (lift: number, long: number): Point[] => Array.from({ length: 40 }, (_, i) => { const t = i / 39; return [x + (w + long) * t, top + (sin(t * 6.4 + lift) * 2.4 - t * t * lift * 9) * size]; });
  pen.stroke(wave(0.4, 40 * size), { w: 3.6 * size, hue, from: 0.3, to: 0.75, taper: [0.05, 0.5] });
  pen.stroke(wave(1.6, 74 * size), { w: 1.6 * size, hue: HUE.gold, from: 0.4, to: 0.9, taper: [0.1, 0.5] });
  pen.stroke(wave(2.6, 96 * size), { w: 2.2 * size, hue, part: slot, from: 0, to: 0.9, taper: [0.3, 0.5] });
};
