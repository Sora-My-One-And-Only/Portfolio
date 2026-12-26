/** 折れ線を、角を丸めた 1 本の帯にする */
export interface Bend { x: number; y: number; /** 角の丸み */ r?: number; /** この角を曲がったあとの幅 */ w?: number }
/** 円に沿って回る。a から b へ（ラジアン） */
export interface Ring { cx: number; cy: number; r: number; a: number; b: number }
export interface Point { x: number; y: number; /** 進む向き */ u: number; v: number; w: number; /** はじめからの道のり */ s: number; /** 曲がり具合（1 / 半径。左へ曲がるのが正） */ c: number; /** 奥へ沈める長さ */ z: number }

const STEP = 0.24, unit = (x: number, y: number) => { const l = Math.hypot(x, y) || 1; return [x / l, y / l] as const; };
/** 真ん中の線から、進む向きの左へ d だけずらした線。角の丸みも、同じ中心の円になるようにそろえる */
export function beside(line: Bend[], d: number): Bend[] {
  return line.map((one, i) => {
    const [ux, uy] = i ? unit(one.x - line[i - 1].x, one.y - line[i - 1].y) : unit(line[1].x - one.x, line[1].y - one.y), [vx, vy] = i < line.length - 1 ? unit(line[i + 1].x - one.x, line[i + 1].y - one.y) : [ux, uy];
    const k = d / (1 + ux * vx + uy * vy), left = Math.sign(ux * vy - uy * vx);
    return { ...one, x: one.x - (uy + vy) * k, y: one.y + (ux + vx) * k, r: one.r === undefined ? undefined : Math.max(0.05, one.r - left * d) };
  });
}
export function trace(line: Bend[], width: number, end?: Ring): Point[] {
  const out: Point[] = []; let [w, s] = [width, 0];
  const put = (x: number, y: number, u: number, v: number, wide: number, c = 0, z = 0) => { const last = out.at(-1); if (last) { const far = Math.hypot(x - last.x, y - last.y); if (far < 1e-4) return; s += far; } out.push({ x, y, u, v, w: wide, s, c, z }); };
  const run = (x: number, y: number, u: number, v: number) => { const last = out.at(-1); if (!last) return put(x, y, u, v, w); const [x0, y0] = [last.x, last.y], n = Math.max(1, Math.ceil(Math.hypot(x - x0, y - y0) / STEP)); for (let i = 1; i <= n; i++) put(x0 + (x - x0) * i / n, y0 + (y - y0) * i / n, u, v, w); };
  line.forEach((one, i) => {
    const before = line[i - 1], next = line[i + 1];
    if (!before) { const [u, v] = unit(next.x - one.x, next.y - one.y); return put(one.x, one.y, u, v, w); }
    const [ux, uy] = unit(one.x - before.x, one.y - before.y);
    if (!next) return run(one.x, one.y, ux, uy);
    const [vx, vy] = unit(next.x - one.x, next.y - one.y), turn = Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy), to = one.w ?? w;
    if (Math.abs(turn) < 0.01) { run(one.x, one.y, ux, uy); w = to; return; }
    const r = one.r ?? 0.4, cut = Math.abs(r * Math.tan(turn / 2)), side = Math.sign(turn), [sx, sy] = [one.x - ux * cut, one.y - uy * cut], [cx, cy] = [sx - uy * r * side, sy + ux * r * side], from = w, n = Math.max(4, Math.ceil(Math.abs(turn) * Math.max(6, r * 9)));
    run(sx, sy, ux, uy);
    for (let j = 1; j <= n; j++) { const k = j / n, a = turn * k, [c, z] = [Math.cos(a), Math.sin(a)], [dx, dy] = [sx - cx, sy - cy]; put(cx + dx * c - dy * z, cy + dx * z + dy * c, ux * c - uy * z, ux * z + uy * c, from + (to - from) * k * k * (3 - 2 * k), side / r); }
    w = to;
  });
  // ひと回りして戻ってきた所は、はじめの帯の下へもぐらせる
  if (end) { const n = Math.ceil(Math.abs(end.b - end.a) * Math.max(8, end.r * 5)), way = Math.sign(end.b - end.a); for (let i = 0; i <= n; i++) { const a = end.a + (end.b - end.a) * i / n; put(end.cx + end.r * Math.cos(a), end.cy + end.r * Math.sin(a), -Math.sin(a) * way, Math.cos(a) * way, w, way / end.r, -0.3 * Math.max(0, i / n - 0.7)); } }
  return out;
}
/** 道のり s の場所 */
export function along(path: Point[], s: number) {
  let [a, b] = [0, path.length - 1]; if (s <= 0) return path[0]; if (s >= path[b].s) return path[b];
  while (b - a > 1) { const m = (a + b) >> 1; if (path[m].s <= s) a = m; else b = m; }
  const [p, q] = [path[a], path[b]], k = (s - p.s) / (q.s - p.s), mix = (x: number, y: number) => x + (y - x) * k;
  return { x: mix(p.x, q.x), y: mix(p.y, q.y), u: mix(p.u, q.u), v: mix(p.v, q.v), w: mix(p.w, q.w), s, c: p.c, z: p.z };
}
/** 線の上で、点にいちばん近い所までの道のり */
export const nearest = (path: Point[], x: number, y: number) => path.reduce((best, p) => { const far = (p.x - x) ** 2 + (p.y - y) ** 2; return far < best.far ? { far, s: p.s } : best; }, { far: 1e9, s: 0 }).s;
