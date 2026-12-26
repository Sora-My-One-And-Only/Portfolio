import { dice, type Mat, type Plate } from './plate';

/** ドットの座標での四角。画面の部品（data-sign）の場所も、これで受け取る */
export interface Box { x: number; y: number; w: number; h: number }
export const snap = ({ x, y, w, h }: Box): Box => { const [a, b] = [Math.round(x), Math.round(y)]; return { x: a, y: b, w: Math.round(x + w) - a, h: Math.round(y + h) - b }; };

/** 夜の街：空のグラデーションと、遠くの建物を 3 列。day を付けると、夜明けの空になる */
export function town(p: Plate, { x, y, w, h }: Box, seed: number, day = false) {
  p.clip(x, y, w, h); const sky: Mat = day ? 'dawn' : 'sky';
  for (let j = 0; j < h; j++) { const v = j / h; p.box(x, y + j, w, 1, sky, day ? 1.2 + v * 6.2 : 0.2 + v ** 1.5 * 6.4); }
  if (!day) for (let i = 0; i < w * h / 260; i++) { const [a, b, k] = [dice(i, seed), dice(i, seed + 1), dice(i, seed + 2)]; p.lit(x + a * w, y + b * b * h * 0.7, 1, 1, k > 0.8 ? 'mint' : 'cloth', 2.6 + k * 4); }
  for (let row = 0; row < 3; row++) {
    let at = x - dice(row, seed) * 12, n = 0; const tone = day ? 5.4 - row * 1.3 : 2.4 - row * 0.8, mat: Mat = day ? 'dawn' : 'brick';
    while (at < x + w) {
      const a = 9 + Math.floor(dice(n, seed + row * 9 + 3) * 16), tall = h * (0.16 + 0.30 * dice(n, seed + row * 9 + 4)) * (1.18 - row * 0.22), top = y + h - tall; p.box(at, top, a, tall, day ? (row ? 'sky' : mat) : mat, day && row ? 6.2 - row : tone); p.box(at, top, a, 1, day && row ? 'sky' : mat, (day && row ? 6.2 - row : tone) + 1); if (dice(n, seed + 5) > 0.6) p.box(at + a * 0.4, top - 5, 1, 5, mat, tone);
      for (let j = 3; j < tall - 2; j += 4) for (let i = 2; i < a - 2; i += 3) { const k = dice(i * 7 + j * 13 + n * 31, seed + row); if (k > (day ? 0.90 : 0.66)) p.lit(at + i, top + j, 1, 2, k > 0.93 ? 'rose' : k > 0.88 ? 'mint' : 'gold', day ? 6 : 3 + row * 0.9 + k * 1.6); }
      at += a + (dice(n, seed + 6) > 0.75 ? 4 : 0); n++;
    }
  }
  p.clip();
}
/** 窓：枠と、外の夜の街。桟は cols 本ぶん */
export function pane(p: Plate, box: Box, cols: number, seed: number, frame: Mat = 'steel', t = 3.4) {
  const { x, y, w, h } = box; p.box(x - 4, y - 4, w + 8, h + 8, frame, t); p.box(x - 4, y - 4, w + 8, 1, frame, t + 1.4); p.box(x - 4, y + h + 3, w + 8, 1, frame, t - 1.4); town(p, box, seed); p.lamp(x, y, w, h);
  for (let i = 1; i < cols; i++) { const at = Math.round(x + w * i / cols); p.box(at - 1, y, 3, h, frame, t); p.box(at - 1, y, 1, h, frame, t + 1.2); } p.box(x - 1, y, w + 2, 1, 'ink', 1); p.slab(x - 6, y + h + 3, w + 12, 4, frame, t + 0.8);
}
/** 腰の高さまでのタイルと、その上の壁 */
export function wall(p: Plate, h: number, floor: number, dado: number, mat: Mat, t: number) {
  p.box(0, 0, p.w, h, mat, t); for (let i = 0; i < p.w; i += 46) p.box(i, 0, 1, dado, mat, t - 0.7);
  p.box(0, dado, p.w, floor - dado, 'steel', t - 0.4); for (let y = dado + 2, row = 0; y < floor; y += 8, row++) for (let x = (row % 2) * -8; x < p.w; x += 16) { p.box(x, y, 15, 7, 'steel', t + (dice(x + row * 57, 3) - 0.5) * 0.7); p.box(x, y, 15, 1, 'steel', t + 0.9); }
  p.box(0, dado - 3, p.w, 4, 'case', t + 1.6); p.box(0, dado - 3, p.w, 1, 'case', t + 3); p.box(0, floor - 5, p.w, 5, 'case', t - 0.8); p.box(0, floor - 5, p.w, 1, 'case', t + 0.8);
}
/** 床：奥へ狭まる目地。真ん中（mid）へ向かって線が集まる */
export function floorboards(p: Plate, floor: number, mid: number, t = 2.4) {
  const deep = p.h - floor; p.box(0, floor, p.w, deep, 'tile', t); for (let i = -14; i <= 14; i++) for (let y = 0; y < deep; y++) { const k = 0.55 + 0.9 * y / deep, x = mid + i * 34 * k; p.dot(x, floor + y, 'tile', t - 1); } for (const k of [0.10, 0.27, 0.52, 0.86]) p.box(0, floor + deep * k, p.w, 1, 'tile', t - 1); p.add(0, floor, p.w, 1, 1.2);
}
/** 手提の監護仪の枠。box は、画面の開いている所。持ち手・赤と緑の押しぼたん・声の穴・ねじ */
export function casing(p: Plate, box: Box, { handle = true, rim = 7, t = 5 }: { handle?: boolean; rim?: number; t?: number } = {}) {
  const { x, y, w, h } = box, [a, b, c, d] = [x - rim, y - rim, w + rim * 2, h + rim * 2 + 3];
  if (handle) { const s = Math.min(70, w * 0.36), m = x + w / 2; p.poly([[m - s, b + 1], [m - s * 0.84, b - 11], [m + s * 0.84, b - 11], [m + s, b + 1]], 'case', 3); p.poly([[m - s * 0.84, b + 1], [m - s * 0.72, b - 6], [m + s * 0.72, b - 6], [m + s * 0.84, b + 1]], 'ink', 1.4); p.box(m - s * 0.8, b - 11, s * 1.6, 1, 'case', 5.4); p.card(m - s * 0.36, b - 9, s * 0.72, 5, 2, 'case', 4.4); p.box(a + 14, b - 5, 20, 6, 'mint', 3.4); p.box(a + 14, b - 5, 20, 1, 'mint', 5.4); p.card(a + 17, b - 10, 14, 6, 2, 'red', 4.6); p.box(a + 19, b - 9, 8, 1, 'red', 6.4); }
  p.card(a - 1, b - 1, c + 2, d + 2, 7, 'ink', 0.6); p.card(a, b, c, d, 6, 'case', t); p.box(a + 5, b, c - 10, 1, 'case', t + 2); p.box(a, b + 6, 1, d - 12, 'case', t + 1.4); p.box(a + 5, b + 1, c - 10, 1, 'case', t + 1); p.box(a + 5, b + d - 2, c - 10, 2, 'case', t - 1.6); p.box(a + c - 2, b + 6, 2, d - 12, 'case', t - 1.2);
  p.box(x - 2, y - 2, w + 4, h + 4, 'ink', 1); p.box(x - 2, y + h + 1, w + 4, 1, 'case', t + 1.6); p.box(x, y, w, h, 'ink', 1.2); p.lamp(x, y, w, h);
  for (const [u, v] of [[a + 3, b + 3], [a + c - 5, b + 3], [a + 3, b + d - 6], [a + c - 5, b + d - 6]]) { p.box(u, v, 2, 2, 'case', t - 2); p.dot(u, v, 'case', t + 2); }
  for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) p.dot(a + c - 26 + i * 3, b + d - 6 + j * 2, 'case', t - 3);
}
/** 夹板：紙をはさんだ板。box は、紙の所 */
export function clipboard(p: Plate, { x, y, w, h }: Box) {
  p.card(x - 8, y - 9, w + 16, h + 17, 5, 'ink', 0.6); p.card(x - 7, y - 8, w + 14, h + 15, 4, 'case', 4.4); p.box(x - 4, y - 8, w + 8, 1, 'case', 6.4); p.box(x - 7, y - 4, 1, h + 8, 'case', 5.6); p.box(x - 4, y + h + 5, w + 8, 2, 'case', 2.6);
  p.box(x - 1, y - 1, w + 4, h + 4, 'case', 2.4); p.box(x + 1, y + 1, w, h, 'cloth', 4.4); p.box(x, y, w, h, 'cloth', 6); p.lamp(x, y, w, h);
  const m = x + w / 2; p.card(m - 17, y - 13, 34, 11, 3, 'ink', 0.8); p.card(m - 16, y - 12, 32, 9, 2, 'steel', 4.6); p.box(m - 14, y - 12, 28, 1, 'steel', 6.6); p.card(m - 6, y - 18, 12, 9, 4, 'steel', 4); p.oval(m, y - 13.5, 2.2, 2.2, 'ink', 1);
}
/** ベッド。x は左の端、y は床。掛け布団より下の部分は front に描いて、うさぎの手前に重ねる */
export function bed(p: Plate, x: number, y: number, long: number, part: 'back' | 'front') {
  const top = y - 26; if (part === 'back') { p.seg(x + 2, y - 2, x + 2, top - 20, 1.6, 'steel', 5); p.card(x, top - 24, 6, 24, 2, 'steel', 5); p.box(x + 1, top - 22, 1, 20, 'steel', 7); p.card(x + 4, top - 10, 22, 13, 4, 'cloth', 5.6); p.box(x + 8, top - 9, 14, 1, 'cloth', 7); p.box(x + 2, top + 2, long, 7, 'cloth', 4.6); return; }
  p.poly([[x + 18, top - 4], [x + 26, top - 8], [x + long - 4, top - 6], [x + long, top], [x + long, top + 12], [x + 14, top + 12]], 'mint', 4, 1.2); p.poly([[x + 18, top - 4], [x + 26, top - 8], [x + 36, top - 7], [x + 30, top + 4], [x + 16, top + 4]], 'cloth', 6, 1); for (let i = 0; i < 4; i++) p.seg(x + 44 + i * 13, top - 4, x + 40 + i * 13, top + 10, 0.8, 'mint', 3.2);
  p.box(x, top + 11, long + 4, 4, 'steel', 4.6); p.box(x, top + 11, long + 4, 1, 'steel', 6.4); p.card(x + long, top - 9, 5, 24, 2, 'steel', 4.6); for (const u of [x + 5, x + long - 4]) { p.box(u, top + 15, 3, 8, 'steel', 3.4); p.oval(u + 1.5, y - 2, 3, 2.6, 'ink', 2); p.dot(u + 1, y - 2, 'steel', 6); } p.box(x + 10, top + 17, long - 18, 1, 'steel', 2.6);
}
/** 鉢植え */
export function plant(p: Plate, x: number, y: number, tall: number, seed: number) { p.poly([[x - 8, y - 13], [x + 8, y - 13], [x + 6, y], [x - 6, y]], 'rose', 2.8, 0.8); p.box(x - 9, y - 15, 18, 3, 'rose', 4); for (let i = 0; i < 11; i++) { const a = (dice(i, seed) - 0.5) * 2.5, l = tall * (0.6 + 0.4 * dice(i, seed + 1)), tx = x + Math.sin(a) * l * 0.7, ty = y - 14 - Math.cos(a) * l; p.seg(x, y - 14, tx, ty, 0.7, 'leaf', 2.4); p.oval(tx, ty, 3.6, 6, 'leaf', 3 + dice(i, seed + 2) * 1.6, 1.3); } }
/** 丸い時計 */
export function clock(p: Plate, x: number, y: number, r: number, hour: number) { p.oval(x, y, r + 1.6, r + 1.6, 'ink', 1); p.oval(x, y, r + 0.6, r + 0.6, 'case', 4.6, 1.4); p.oval(x, y, r - 1, r - 1, 'cloth', 5.6); for (let i = 0; i < 12; i += 3) p.dot(x - 0.5 + Math.sin(i / 6 * Math.PI) * (r - 2.6), y - 0.5 - Math.cos(i / 6 * Math.PI) * (r - 2.6), 'ink', 2); p.seg(x, y, x + Math.sin(hour / 6 * Math.PI) * r * 0.45, y - Math.cos(hour / 6 * Math.PI) * r * 0.45, 0.8, 'ink', 1); p.seg(x, y, x + r * 0.62, y - 1, 0.6, 'red', 4); }
/** 天井の灯り。長い棒の灯りと、下へ落ちる光 */
export function tube(p: Plate, x: number, y: number, w: number, long: number, by: number) { p.box(x + 8, 0, 1, y, 'steel', 2); p.box(x + w - 9, 0, 1, y, 'steel', 2); p.slab(x, y, w, 4, 'steel', 4); p.lit(x + 2, y + 4, w - 4, 2, 'cloth', 7); p.cone(x + w / 2, y + 6, w / 2, 0.42, long, by, [0.10, 0.22, 0.34]); }
/** 字のない張り紙 */
export function bill(p: Plate, x: number, y: number, w: number, h: number, m: Mat, kind: 'heart' | 'eye' | 'lines' | 'hare') {
  p.box(x + 1, y + 1, w, h, 'ink', 1); p.box(x, y, w, h, m, 5.4); p.box(x, y, w, 1, m, 6.6); const [cx, cy] = [x + w / 2, y + h / 2];
  if (kind === 'heart') heart(p, cx, cy - 2, 5, 'red', 4.4); if (kind === 'eye') for (let r = 0; r < 5; r++) for (let i = 0; i <= r + 1; i++) { const s = Math.max(1, 4 - r); p.box(cx - (r + 1) * (s + 1) / 2 + i * (s + 1) - s / 2 + 0.5, y + 4 + r * 5 - (r > 2 ? r - 2 : 0), s, s, 'ink', 1); }
  if (kind === 'lines') for (let i = 0; i < Math.floor((h - 8) / 4); i++) p.box(x + 4, y + 6 + i * 4, (w - 8) * (0.6 + 0.4 * dice(i, x)), 1, 'ink', 3); if (kind === 'hare') { p.oval(cx, cy + 3, 5, 4.4, 'cloth', 7); p.box(cx - 4, cy - 7, 2, 7, 'cloth', 7); p.box(cx + 2, cy - 7, 2, 7, 'cloth', 7); p.dot(cx - 2, cy + 2, 'ink', 1); p.dot(cx + 1, cy + 2, 'ink', 1); }
}
/** ハート。s は、半分の幅 */
export function heart(p: Plate, cx: number, cy: number, s: number, m: Mat, t: number, round = 1.6) { const k = s / 2; p.oval(cx - k, cy - k * 0.55, k * 1.12, k * 1.12, m, t + 0.4, round); p.oval(cx + k, cy - k * 0.55, k * 1.12, k * 1.12, m, t, round); p.poly([[cx - s * 1.02, cy - k * 0.2], [cx + s * 1.02, cy - k * 0.2], [cx, cy + s * 1.12]], m, t - 0.2, 1.4); p.box(cx - k * 0.7, cy - k * 0.7, k * 1.4, k * 0.8, m, t); }
