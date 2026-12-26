import { clamp, dice, mix, ramp } from '../stage/maths';

export type P2 = [number, number];
/** 切れた 1 片。poly は画面の上の px（左上が原点） */
export interface Piece { poly: P2[]; mid: P2 }
/** 剣の通ったあと：端から端まで。start は、走り出す時刻（0〜1） */
export interface Slash { a: P2; b: P2; start: number }
export interface Move { x: number; y: number; turn: number; size: number }
export interface Cut { pieces: Piece[]; lines: Slash[]; /** 時刻 f（0〜1）での、片の動き */ move(i: number, f: number): Move; /** 切り口の熱さ・時間の止まった青さ・すき間からもれる光 */ heat(f: number): number; still(f: number): number; dawn(f: number): number; /** 走る速さ */ run: number }

/** 凸の形を、点 o を通る向き d の線で、2 つに分ける */
function split(poly: P2[], o: P2, d: P2): [P2[], P2[]] {
  const side = ([x, y]: P2) => (x - o[0]) * d[1] - (y - o[1]) * d[0], out: [P2[], P2[]] = [[], []];
  poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], [a, b] = [side(p), side(q)]; if (a >= 0) out[0].push(p); if (a <= 0) out[1].push(p); if (a * b < 0) { const t = a / (a - b), m: P2 = [mix(p[0], q[0], t), mix(p[1], q[1], t)]; out[0].push(m); out[1].push(m); } }); return out;
}
const area = (poly: P2[]) => Math.abs(poly.reduce((sum, [x, y], i) => { const [u, v] = poly[(i + 1) % poly.length]; return sum + x * v - u * y; }, 0) / 2);
const middle = (poly: P2[]): P2 => { const n = poly.length; return [poly.reduce((s, p) => s + p[0], 0) / n, poly.reduce((s, p) => s + p[1], 0) / n]; };
/** 章と章の間の切り方。角度（度。右上がりが正）・まん中からのずれ（高さに対する割合） */
const LINES: [angle: number, off: number][][] = [
  [[27, 0.02]],
  [[38, -0.02], [-33, 0.03]],
  [[64, -0.62], [64, -0.02], [64, 0.56]],
  [[14, -0.24], [-52, 0.30], [71, -0.42], [-21, 0.22], [39, 0.46], [-74, -0.52], [4, 0.04], [-37, -0.72]],
  [[1.6, 0.04]],
];
const easeIn = (t: number, k: number) => clamp(t) ** k;
/** i 番目の章から、次の章へ移るときの切り方（0〜4）。w・h は画面の大きさ */
export function cut(i: number, w: number, h: number): Cut {
  let pieces: P2[][] = [[[0, 0], [w, 0], [w, h], [0, h]]]; const lines: Slash[] = [], far = Math.hypot(w, h), falls = i === 3;
  LINES[i].forEach(([angle, off], k) => { const a = angle * Math.PI / 180, d: P2 = [Math.cos(a), -Math.sin(a)], n: P2 = [-d[1], d[0]], o: P2 = [w / 2 + n[0] * off * h, h / 2 + n[1] * off * h]; pieces = pieces.flatMap(poly => split(poly, o, d).filter(one => one.length > 2 && area(one) > w * h * 0.0004));
    const back = k % 2 ? -1 : 1; lines.push({ a: [o[0] - d[0] * far * 0.62 * back, o[1] - d[1] * far * 0.62 * back], b: [o[0] + d[0] * far * 0.62 * back, o[1] + d[1] * far * 0.62 * back], start: k * (falls ? 0.021 : 0.035) }); });
  const ends = lines[lines.length - 1].start + 0.07, dirs = LINES[i].map(([angle]) => { const a = angle * Math.PI / 180; return [Math.cos(a), -Math.sin(a)] as P2; }), made = pieces.map(poly => ({ poly, mid: middle(poly) }));
  const sideOf = (one: Piece, k: number) => { const { a, b } = lines[k]; return Math.sign((one.mid[0] - a[0]) * (b[1] - a[1]) - (one.mid[1] - a[1]) * (b[0] - a[0])) * (k % 2 ? -1 : 1); };
  const goes = made.map((one, j) => {
    if (falls) { const [r1, r2, r3] = [dice(j, 1), dice(j, 2), dice(j, 3)]; return { slip: [(r1 - 0.5) * 0.014 * w, (r2 - 0.5) * 0.022 * h, (r3 - 0.5) * 0.045] as const, wait: 0.16 * r2 + 0.10 * (1 - one.mid[1] / h), out: [(one.mid[0] / w - 0.5) * 0.35 * w + (r1 - 0.5) * 0.2 * w, 1.75 * h, (r3 - 0.5) * 2.6] as const }; }
    if (i === 2) { const order = [0, 1, 2].filter(k => sideOf(one, k) > 0).length, up = order % 2 ? 1 : -1, [dx, dy] = dirs[0], long = h * 1.75; return { slip: [dx * up * 0.018 * h, dy * up * 0.018 * h, 0] as const, wait: 0.05 * order, out: [dx * up * long, dy * up * long, 0] as const }; }
    if (i === 1) { const [s0, s1] = [sideOf(one, 0), sideOf(one, 1)], [x, y] = s0 === s1 ? [0, -s0 * 1.15 * h] : [-s0 * 1.02 * w, 0]; return { slip: [x * 0.010, y * 0.014, 0] as const, wait: s0 === s1 ? 0.04 : 0, out: [x, y, (s0 === s1 ? 0.10 : -0.10) * s0] as const }; }
    const s = sideOf(one, 0), [dx, dy] = dirs[0], n: P2 = [dy, -dx]; return i === 4 ? { slip: [s * 0.006 * w, 0, 0] as const, wait: 0, out: [s * 0.05 * w, s * -0.64 * h, 0] as const } : { slip: [dx * s * 0.016 * w, dy * s * 0.016 * w, 0] as const, wait: 0, out: [dx * s * 1.12 * w + n[0] * s * -0.18 * h, dy * s * 1.12 * w + n[1] * s * -0.18 * h, s * 0.05] as const };
  });
  const [holds, gone] = falls ? [ends + 0.12, 0.96] : [ends + 0.07, 0.94];
  return { pieces: made, lines, run: falls ? 0.05 : 0.075,
    move(j, f) { const { slip, wait, out } = goes[j], s = ramp(ends - 0.05, ends + 0.015, f), t = easeIn((f - holds - wait) / (gone - holds - (falls ? 0.26 : wait)), falls ? 2.1 : 2.3); return { x: slip[0] * s + out[0] * t, y: slip[1] * s + out[1] * t, turn: slip[2] * s + out[2] * t, size: 1 }; },
    heat: f => ramp(ends - 0.05, ends, f) * mix(1, 0.24, ramp(ends, 0.7, f)), still: f => (falls ? ramp(0.0, ends, f) * (1 - ramp(holds + 0.04, holds + 0.34, f)) : 0), dawn: f => (i === 4 ? ramp(ends, 0.5, f) * (1 - ramp(0.55, 0.95, f)) : 0) };
}
