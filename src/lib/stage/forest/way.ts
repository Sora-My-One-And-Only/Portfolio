import { Color, Group, type Vector3Tuple } from 'three';
import { TURN } from '../../forest/view';
import { piece } from '../kirby/kit';
import { lathe, loft, slab, taper } from '../parts';
import { chapterAt, RIVER, road, stand } from './land';
import { BARE, type Looks } from './looks';
import { fence, lamppost, shelf, stone } from './props';
import { board, log, pole } from './wood';

const TAU = Math.PI * 2;
/** 太鼓橋：川に沿わず、道に沿って渡る。手前が +z */
function bridge() {
  const long = 6.6, many = 21, rise = (z: number) => 0.02 + 0.74 * Math.cos(z / long * Math.PI) ** 1.4, lean = (z: number) => Math.atan((rise(z + 0.05) - rise(z - 0.05)) / 0.1), at = (i: number) => (i / (many - 1) - 0.5) * (long - 0.34), wood = ['#cf9a62', '#c48d55', '#d8a56e'];
  const rail = (x: number, up: number, r: number, hex: string) => piece(taper(Array.from({ length: 15 }, (_, i): Vector3Tuple => { const z = (i / 14 - 0.5) * (long - 0.2); return [x, rise(z) + up, z]; }), () => r, 40, 10), hex, {}, 0.36, 18);
  return [...Array.from({ length: many }, (_, i) => board(2.15, 0.085, 0.31, wood[(i * 5) % 3], [0, rise(at(i)), at(i)], 'x', { turn: [-lean(at(i)), 0, 0] })), ...[-1.02, 1.02].flatMap(x => [rail(x, -0.10, 0.075, '#a8703f'), rail(x, 0.56, 0.055, '#a8703f'), rail(x, 0.32, 0.034, '#c48d55'), ...Array.from({ length: 6 }, (_, i) => { const z = (i / 5 - 0.5) * (long - 0.7); return [pole(0.065, 0.82, '#a8703f', [x, rise(z) - 0.08, z]), piece(loft(8, 12, (t, a) => { const f = (t - 0.5) * Math.PI, r = 0.095 * Math.cos(f); return [x + Math.cos(a * TAU) * r, rise(z) + 0.80 + Math.sin(f) * 0.095, z + Math.sin(a * TAU) * r]; }), '#e6bd86', {}, 0.4)]; }).flat()])];
}
/** 長いす */
const bench = () => [...[-0.16, 0, 0.16].map(z => board(1.5, 0.06, 0.14, '#cf9a62', [0, 0.46, z], 'x', { gloss: 0.34 })), ...[0.66, 0.84].map(y => board(1.5, 0.13, 0.05, '#cf9a62', [0, y, -0.27 - (y - 0.66) * 0.2], 'x', { gloss: 0.34, turn: [-0.18, 0, 0] })), ...[-0.62, 0.62].flatMap(x => [board(0.08, 0.50, 0.08, '#8f6540', [x, 0.21, 0.18], 'y'), board(0.08, 1.02, 0.08, '#8f6540', [x, 0.44, -0.26], 'y', { turn: [-0.14, 0, 0] })])];
/** 郵便受け。耳の形の旗 */
const post = () => [pole(0.06, 0.95, '#a8703f', [0, -0.05, 0]), piece(loft(14, 24, (t, a) => { const u = a * TAU, y = Math.sin(u), z = (t - 0.5) * 0.52, end = t < 0.02 || t > 0.98 ? 0.01 : 1; return [Math.cos(u) * 0.17 * end, 1.06 + (y > 0 ? y * 0.17 : Math.max(-0.13, y * 0.4)) * end, z]; }), '#e2603f', {}, 0.5), piece(slab(0.05, 0.03, 0.02, 0.008), '#fbf0d8', { at: [0, 1.07, 0.27] }, 0.5, BARE), ...[1, -1].map(s => piece(loft(8, 10, (t, a) => { const f = (t - 0.5) * Math.PI, r = Math.cos(f) ** 0.8; return [0.19 + Math.cos(a * TAU) * 0.012 * r, 1.10 + t * 0.24, s * (0.03 + 0.02 * t) + Math.sin(a * TAU) * 0.028 * r]; }), '#f2c14e', {}, 0.5))];
const stump = (r: number) => [pole(r, 0.42, '#80634a', [0, -0.04, 0], { n: 24 }), piece(lathe([[0.001, 0.38], [r * 0.92, 0.38], [r * 0.92, 0.392], [0.001, 0.394]], 24), (x, _y, z) => new Color(Math.sin(Math.hypot(x, z) * 70) > 0.4 ? '#d3a66c' : '#ecc995'), {}, 0.12)];

/** 章と章の間の、道ばた：橋・柵・街灯・長いす・切り株。どの章でも、奥の景色になり、送る間は、目の前を通りすぎる */
export async function way(look: Looks, rest: () => Promise<void>) {
  const all = new Group(), still = shelf(), list: { one: Group; at: number }[] = [], put = (parts: ReturnType<typeof bench>, x: number, s: number, turn = 0) => { const one = new Group(); still.put(one, parts, look.kit); stand(one, x, s, turn); all.add(one); list.push({ one, at: s }); };
  const slope = Math.atan(road(RIVER + 0.5) - road(RIVER - 0.5)), over = new Group(); still.put(over, bridge(), look.kit); stand(over, road(RIVER), RIVER, -slope, 0.03, 0); all.add(over); list.push({ one: over, at: RIVER }); await rest();
  // [章, 奥への長さ, 道のまんなかからの離れ, 種類]
  const c = (i: number, s: number) => chapterAt(i) + s; for (const [i, s, side] of [[0, 11.5, 1], [0, 32, -1], [1, 21.5, -1], [1, 34.5, 1], [2, 12.5, -1], [2, 27, 1], [3, 33, 1], [4, 13, -1], [4, 30, 1], [5, 21, 1], [5, 38, -1]] as const) put(lamppost(0, 0, side), road(c(i, s)) - side * 1.75, c(i, s)); await rest();
  for (const [i, s, x, long, turn] of [[0, 9.4, 2.2, 1.7, 0.15], [0, 9.0, 4.0, 1.7, 0.05], [0, 22, -2.6, 1.7, 1.45], [0, 24, -2.8, 1.7, 1.50], [1, 23.0, 3.4, 1.7, 1.55], [2, 11.0, 2.6, 1.7, 0.10], [2, 10.8, 4.4, 1.7, -0.08], [2, 21.0, -3.0, 1.7, 1.50], [2, 23.0, -3.1, 1.7, 1.56], [4, 22.0, -3.0, 1.7, 1.50], [4, 24.0, -2.9, 1.7, 1.60], [5, 12.5, -3.2, 1.7, 0.1], [5, 12.8, -5.0, 1.7, 0.1]] as const) put(fence(long, 0, 0, 0), (Math.abs(turn) > 1 ? road(c(i, s)) : 0) + x, c(i, s), turn); await rest();
  put(bench(), road(c(0, 27)) + 2.5, c(0, 27), -0.5); put(bench(), road(c(2, 30)) - 2.6, c(2, 30), 0.5); put(bench(), road(c(4, 18.5)) + 2.5, c(4, 18.5), -0.4); put(post(), 3.2, c(1, 10.6), -0.3); put(post(), road(c(3, 35)) + 1.9, c(3, 35), -0.2); put([...stump(0.34), stone(8, 0.13, [0.5, 0, 0.1])], -5.2, c(0, 14.0)); put(stump(0.30), 6.6, c(2, 12.0)); put([...log(1.7, 0.17, [0.85, 0.13, 0], 0.2), stone(17, 0.16, [-1.1, 0, 0.1])], -5.4, c(3, 13.5), 0.3); put([stone(21, 0.52, [0, 0.14, 0], 0.8), stone(22, 0.26, [0.62, 0.02, 0.14])], 6.2, c(0, 19)); put([stone(23, 0.46, [0, 0.12, 0], 0.8), stone(24, 0.22, [-0.54, 0.02, 0.14])], -6.0, c(4, 19.5)); await rest();
  return { all, /** from より手前の物は、まだ海の中なので、出さない（ラジアン） */
    set({ p, from, every }: { p: number; from: number; every: boolean }) { list.forEach(({ one, at }) => { const a = at / chapterAt(1) * TURN - p * TURN; one.visible = every || a > Math.max(-0.26, from) && a < 0.80; }); }, drop() { still.drop(); } };
}
