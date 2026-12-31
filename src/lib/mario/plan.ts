import { mix, ramp } from '../stage/maths';

/** 紙の上の 1 か所を見ている、窓の置き方：真ん中（px）・傾き（ラジアン、時計回り）・大きさ */
export interface Frame { x: number; y: number; a: number; z: number }
/** 広げた手引きの上の、章ごとの場所（窓の幅と高さとの割合）と、傾き（度）。どの 2 つも、窓 1 つ分より離しておく（止まっている間に、隣の章の端が見えないように） */
const SPOTS: [number, number, number][] = [[0, 0, 0], [1.34, 0.24, 5], [1.16, 1.66, -4], [2.56, 1.82, 5], [2.42, 3.24, -5], [3.80, 3.36, 0]];

/** i 番の章を、まっすぐ見ているときの窓 */
export const home = (i: number, w: number, h: number): Frame => { const [x, y, turn] = SPOTS[i]; return { x: x * w, y: y * h, a: turn * Math.PI / 180, z: 1 }; };
/** 章から章へ渡る途中。k は 0〜1。離れているほど、いったん遠くから見下ろす */
export function between(from: number, to: number, k: number, w: number, h: number): Frame {
  const [a, b] = [home(from, w, h), home(to, w, h)], e = ramp(0, 1, k), far = Math.hypot((b.x - a.x) / w, (b.y - a.y) / h);
  return { x: mix(a.x, b.x, e), y: mix(a.y, b.y, e), a: mix(a.a, b.a, e), z: 1 - Math.min(0.56, 0.11 * far) * Math.sin(Math.PI * e) ** 0.9 };
}
/** 渡るのにかかる時間（秒） */
export const spanOf = (from: number, to: number) => 1.02 + 0.13 * Math.max(0, Math.abs(to - from) - 1);
/** 窓 cam から見た、紙の上の置き方 one（章の真ん中が、窓のどこに・どんな傾きで見えるか） */
export function seen(cam: Frame, one: Frame, w: number, h: number): Frame {
  const [dx, dy, c, s] = [one.x - cam.x, one.y - cam.y, Math.cos(cam.a), Math.sin(cam.a)];
  return { x: w / 2 + cam.z * (c * dx + s * dy), y: h / 2 + cam.z * (c * dy - s * dx), a: one.a - cam.a, z: cam.z * one.z };
}
/** 置き方 f の中の点（真ん中からの px）が、窓のどこに見えるか */
export const spot = (f: Frame, x: number, y: number): [number, number] => { const [c, s] = [Math.cos(f.a), Math.sin(f.a)]; return [f.x + f.z * (c * x - s * y), f.y + f.z * (s * x + c * y)]; };
/** その逆：窓の上の点が、置き方 f の中では、どこになるか */
export const inside = (f: Frame, x: number, y: number): [number, number] => { const [dx, dy, c, s] = [x - f.x, y - f.y, Math.cos(f.a), Math.sin(f.a)]; return [(c * dx + s * dy) / f.z, (c * dy - s * dx) / f.z]; };
/** 部品の中の、部品の場所（拡大や傾きを掛ける前の px） */
export function flat(el: HTMLElement, root: HTMLElement) { let [x, y, one] = [0, 0, el as HTMLElement | null]; while (one && one !== root) { x += one.offsetLeft; y += one.offsetTop; one = one.offsetParent as HTMLElement | null; } return { x, y, w: el.offsetWidth, h: el.offsetHeight }; }

type Pair = [number, number];
/** 1×1 の四角を、4 つの点（左上・右上・右下・左下）へ、遠近をつけて写す：x・y・割る数の、3 行の係数（最後の 1 は省く） */
export function square([p, q, r, s]: Pair[]) {
  const [dx1, dy1, dx2, dy2] = [q[0] - r[0], q[1] - r[1], s[0] - r[0], s[1] - r[1]], [sx, sy] = [p[0] - q[0] + r[0] - s[0], p[1] - q[1] + r[1] - s[1]], det = dx1 * dy2 - dx2 * dy1 || 1e-6, g = (sx * dy2 - dx2 * sy) / det, k = (dx1 * sy - sx * dy1) / det;
  return [q[0] - p[0] + g * q[0], s[0] - p[0] + k * s[0], p[0], q[1] - p[1] + g * q[1], s[1] - p[1] + k * s[1], p[1], g, k];
}
/** w×h の部品を、4 つの点へぴったり貼る、CSS の行列 */
export function stick(w: number, h: number, corners: Pair[]) {
  const [a, b, c, d, e, f, g, k] = square(corners), m = [a / w, d / w, 0, g / w, b / h, e / h, 0, k / h, 0, 0, 1, 0, c, f, 0, 1];
  return `matrix3d(${m.map(v => +v.toFixed(7)).join(',')})`;
}
