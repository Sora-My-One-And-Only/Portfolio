import { Vector3 } from 'three';

/** 面 1 つ。by は、割れてできた面なら、となりのかけらの番号。もとの結晶の面なら -1 */
export interface Face { spots: Vector3[]; n: Vector3; by: number }
/** 出っぱりだけの立体（面の集まり） */
export type Solid = Face[];

/** 中身の詰まった、大きな箱。ここから、面で切り出していく */
export function block(r: number, low: number, high: number): Solid {
  const at = (x: number, y: number, z: number) => new Vector3(x * r, y ? high : low, z * r), side = (n: [number, number, number], ...spots: Vector3[]): Face => ({ spots, n: new Vector3(...n), by: -1 });
  const [a, b, c, d, e, f, g, h] = [at(-1, 0, 1), at(1, 0, 1), at(1, 0, -1), at(-1, 0, -1), at(-1, 1, 1), at(1, 1, 1), at(1, 1, -1), at(-1, 1, -1)];
  return [side([0, 0, 1], a, b, f, e), side([1, 0, 0], b, c, g, f), side([0, 0, -1], c, d, h, g), side([-1, 0, 0], d, a, e, h), side([0, 1, 0], e, f, g, h), side([0, -1, 0], d, c, b, a)];
}
/** 面（n・x = d）の外側を切り落とす。何も残らなければ null */
export function cut(solid: Solid, n: Vector3, d: number, by: number): Solid | null {
  const out: Solid = [], rim: Vector3[] = [];
  for (const face of solid) {
    const spots: Vector3[] = [], many = face.spots.length;
    for (let i = 0; i < many; i++) {
      const a = face.spots[i], b = face.spots[(i + 1) % many], da = n.dot(a) - d, db = n.dot(b) - d;
      if (da <= 0) spots.push(a);
      if (da * db < 0) { const spot = a.clone().lerp(b, da / (da - db)); spots.push(spot); rim.push(spot); }
    }
    if (spots.length > 2) out.push({ ...face, spots });
  }
  if (!out.length) return null;
  if (rim.length < 3) return out;
  // 切り口：切れ目の点を、面の向きのまわりに並べ直す
  const mid = rim.reduce((sum, one) => sum.add(one), new Vector3()).divideScalar(rim.length), u = rim[0].clone().sub(mid).normalize(), v = n.clone().cross(u);
  const turn = (one: Vector3) => Math.atan2(one.clone().sub(mid).dot(v), one.clone().sub(mid).dot(u));
  const spots = rim.map(one => ({ one, a: turn(one) })).sort((p, q) => p.a - q.a).map(({ one }) => one).filter((one, i, all) => one.distanceToSquared(all[(i + all.length - 1) % all.length]) > 1e-8);
  if (spots.length > 2) out.push({ spots, n: n.clone(), by });
  return out;
}
export const centre = (solid: Solid) => { let many = 0; const sum = new Vector3(); for (const face of solid) for (const spot of face.spots) { sum.add(spot); many++; } return sum.divideScalar(many); };
const span = (solid: Solid, n: Vector3) => { let [low, high] = [1e9, -1e9]; for (const face of solid) for (const spot of face.spots) { const d = n.dot(spot); low = Math.min(low, d); high = Math.max(high, d); } return [low, high]; };
/**
 * 結晶を、くり返し 2 つに割っていく。割れ目は長くまっすぐで、先に入った割れ目の所で止まる（細胞のような模様にならない）。
 * fine は、その場所で、どこまで細かく割るか（m）
 */
export function cleave(solid: Solid, fine: (mid: Vector3) => number, dice: (a: number, b: number) => number) {
  const out: Solid[] = [], todo = [solid], [x, y, z] = [new Vector3(1, 0, 0), new Vector3(0, 1, 0), new Vector3(0, 0, 1)];
  for (let id = 1; todo.length; id++) {
    const one = todo.shift()!, mid = centre(one), long = [x, y, z].map(axis => { const [low, high] = span(one, axis); return high - low; }), most = Math.max(...long);
    if (most < fine(mid)) { out.push(one); continue; }
    // いちばん長い向きを、ななめに断つ
    const n = [x, y, z][long.indexOf(most)].clone().add(new Vector3(dice(id, 1) - 0.5, dice(id, 2) - 0.5, dice(id, 3) - 0.5).multiplyScalar(1.5)).normalize(), [low, high] = span(one, n), d = low + (high - low) * (0.34 + 0.32 * dice(id, 4));
    const halves = [cut(one, n, d, id), cut(one, n.clone().negate(), -d, id)];
    for (const half of halves) if (half) todo.push(half);
  }
  return out;
}
