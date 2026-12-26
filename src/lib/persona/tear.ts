import { BEAT, outline, type Spot } from './burst';
import { jitter } from './letters';

/** 白い紙の縁が、絵の外へ出る幅（px） */
export const EDGE = 16;
const TURN = Math.PI * 2;

/** 落ちた所 (x, y) から見た、枠の縁までの長さ */
function reachOf(a: number, x: number, y: number, w: number, h: number) {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  return Math.min(c > 1e-6 ? (w - x) / c : c < -1e-6 ? -x / c : Infinity, s > 1e-6 ? (h - y) / s : s < -1e-6 ? -y / s : Infinity);
}
/** ページが裂けていく途中の形。size は開いた大きさ（枠の対角線に対する割合）。開ききると、ちょうど枠の四角になるので、絵は切れない */
function hole(x: number, y: number, w: number, h: number, size: number, seed: number, out: number): Spot[] {
  const corners = [[0, 0], [w, 0], [w, h], [0, h]].map(([cx, cy]) => (Math.atan2(cy - y, cx - x) + TURN) % TURN), long = Math.hypot(w, h);
  const angles = [...Array.from({ length: 34 }, (_, i) => (i + jitter(seed, i) * 0.3) / 34 * TURN), ...corners].map(a => (a + TURN) % TURN).sort((a, b) => a - b);
  return angles.map((a, i) => {
    const spike = i % 2 ? 0.52 + jitter(seed + 7, i) * 0.12 : 1 + jitter(seed + 3, i) * 0.3, r = Math.min(reachOf(a, x, y, w, h), long * size * spike) + (out ? out + jitter(seed + 11, i) * out * 0.5 : 0);
    return [x + Math.cos(a) * r, y + Math.sin(a) * r];
  });
}
/** 開ききったあとの、白い縁：手でちぎったように、細かく出入りする */
export function ragged(w: number, h: number, seed: number): Spot[] {
  const spots: Spot[] = [], sides: [number, number, number, number, number, number][] = [[0, 0, w, 0, 0, -1], [w, 0, w, h, 1, 0], [w, h, 0, h, 0, 1], [0, h, 0, 0, -1, 0]];
  sides.forEach(([x0, y0, x1, y1, nx, ny], side) => {
    const many = Math.max(6, Math.round(Math.hypot(x1 - x0, y1 - y0) / 27));
    for (let i = 0; i < many; i++) {
      const k = (i + jitter(seed + side, i) * 0.32) / many, out = i ? EDGE * (0.36 + (jitter(seed + side * 5, i + 40) + 1) * 0.3) : EDGE * 0.8;
      spots.push([x0 + (x1 - x0) * k + nx * out + (i ? 0 : (side === 0 || side === 3 ? -1 : 1) * EDGE * 0.6 * (nx ? 0 : 1)), y0 + (y1 - y0) * k + ny * out]);
    }
  });
  return spots;
}

/** 絵を、落ちた所から裂いて開く。picture は絵の箱、rim はその外の白い紙（絵より EDGE だけ広い箱） */
export function ripOpen(picture: HTMLElement, rim: HTMLElement, x: number, y: number, seed: number) {
  const [w, h] = [picture.offsetWidth, picture.offsetHeight], sizes = [0.1, 0.24, 0.5, 0.86, 1.5], shift = (spots: Spot[]) => outline(spots.map(([a, b]) => [a + EDGE, b + EDGE]));
  const timing = { duration: BEAT * sizes.length * 0.82, fill: 'backwards' } as const, hold = { easing: 'steps(1, end)' };
  picture.animate([...sizes.map((size, i) => ({ clipPath: outline(hole(x, y, w, h, size, seed + i, 0)), ...hold })), { clipPath: outline(hole(x, y, w, h, 3, seed, 0)) }], timing);
  rim.animate([...sizes.map((size, i) => ({ clipPath: shift(hole(x, y, w, h, size, seed + i, 13)), ...hold })), { clipPath: shift(ragged(w, h, seed)) }], timing);
}
/** 静かに置いてあるときの、白い縁の形 */
export const settled = (picture: HTMLElement, seed: number) => outline(ragged(picture.offsetWidth, picture.offsetHeight, seed).map(([a, b]) => [a + EDGE, b + EDGE]));
