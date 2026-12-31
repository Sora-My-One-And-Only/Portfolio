import { clamp, dice, mix } from '../stage/maths';
import { A, type Stamp } from './splat-field';
import type { Plan } from './splat-plan';

/** 道の点の間隔（px） */
const STEP = 9;
export interface Road {
  long: number; /** 道の上の場所（始まりからの px）→ 壁の上の場所 */ at(s: number): [number, number]; /** 進む向き */ way(s: number): [number, number];
  /** 壁の高さ → 道の上の場所。横へ進む所では、下へ進まなくても、少しずつ先へ行く */ reach(y: number): number;
  /** 止まって、顔を出してよい所 */ rests: number[]; /** i 番めの墨（道は、短い墨を並べて塗る） */ stamps(i: number): Stamp[]; /** 墨 1 つ分の長さ（px）と、数 */ pace: number; many: number;
}
/** 目印から目印へ、なめらかにつながる、1 本の墨の道 */
export function lay({ road: marks, unit: u }: Plan): Road | null {
  if (marks.length < 2) return null;
  const xs: number[] = [], ys: number[] = [], fat: number[] = [], rests: number[] = [], ends = [marks[0], ...marks, marks[marks.length - 1]];
  for (let i = 1; i < ends.length - 2; i++) {
    const [a, b, c, d] = [ends[i - 1], ends[i], ends[i + 1], ends[i + 2]], far = Math.hypot(c.x - b.x, c.y - b.y), n = Math.max(2, Math.round(far / STEP)); if (b.rest) rests.push(xs.length);
    // 目印の並びが急に折れても、道が行きすぎないように、向きは、短いほうの間に合わせる
    const pull = (p: typeof a, q: typeof a, r: typeof a, axis: 'x' | 'y') => { const [e, f] = [Math.hypot(q.x - p.x, q.y - p.y), Math.hypot(r.x - q.x, r.y - q.y)]; return (r[axis] - p[axis]) / Math.max(1, e + f) * Math.min(e || f, f || e, far) * 1.05; }, [mx, my, nx, ny] = [pull(a, b, c, 'x'), pull(a, b, c, 'y'), pull(b, c, d, 'x'), pull(b, c, d, 'y')];
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, [h0, h1, h2, h3] = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, -2 * t3 + 3 * t2, t3 - t2]; xs.push(h0 * b.x + h1 * mx + h2 * c.x + h3 * nx); ys.push(h0 * b.y + h1 * my + h2 * c.y + h3 * ny); fat.push(mix(b.wide, c.wide, t)); }
  }
  if (marks[marks.length - 1].rest) rests.push(xs.length - 1);
  const run = [0]; let side = 0, deep = 0; const key = [0]; for (let i = 1; i < xs.length; i++) { const [dx, dy] = [xs[i] - xs[i - 1], ys[i] - ys[i - 1]]; run.push(run[i - 1] + Math.hypot(dx, dy)); side += Math.abs(dx); deep += Math.max(0, dy); key.push(deep + side * 0.34); }
  const long = run[run.length - 1], [y0, y1] = [ys[0], Math.max(...ys)], whole = key[key.length - 1], pace = 30 * u;
  const find = (list: number[], v: number) => { let [a, b] = [0, list.length - 1]; while (b - a > 1) { const m = (a + b) >> 1; if (list[m] <= v) a = m; else b = m; } const gap = list[b] - list[a]; return a + (gap > 0 ? clamp((v - list[a]) / gap) : 0); }, take = (list: number[], i: number) => { const a = Math.floor(i), b = Math.min(list.length - 1, a + 1); return mix(list[a], list[b], i - a); };
  const at = (s: number): [number, number] => { const i = find(run, clamp(s, 0, long)); return [take(xs, i), take(ys, i)]; }, way = (s: number): [number, number] => { const [a, b] = [at(s - 14), at(s + 14)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
  return {
    long, at, way, reach: y => take(run, find(key, clamp((y - y0) / Math.max(1, y1 - y0)) * whole)), rests: rests.map(i => run[i]), pace, many: Math.floor(long / pace) + 1,
    stamps(i) {
      const s = i * pace, [x, y] = at(s), [dx, dy] = way(s), r = 50 * u * take(fat, find(run, s)) * (0.90 + 0.26 * dice(i, 2, 5)), side_ = dice(i, 5, 1) > 0.5 ? 1 : -1, list: Stamp[] = [{ shape: 'drop', team: A, x, y, w: r }];
      if (i % 4 === 1) { const off = r * (0.42 + 0.35 * dice(i, 7, 2)) * side_; list.push({ shape: 'burst', team: A, x: x - dy * off, y: y + dx * off, w: r * (0.52 + 0.30 * dice(i, 1, 8)), seed: i * 0.71, front: 1 }); }
      if (dice(i, 9, 4) > 0.62) { const off = r * (1.35 + 0.95 * dice(i, 4, 4)) * -side_; list.push({ shape: 'drop', team: A, x: x - dy * off + dx * 9, y: y + dx * off + dy * 9, w: (3.5 + 9 * dice(i, 3, 3) ** 2) * u }); }
      return list;
    },
  };
}
