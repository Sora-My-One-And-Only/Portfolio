import type { BufferGeometry, Vector3Tuple } from 'three';
import { bit, loft } from '../parts';

export const TAU = Math.PI * 2;
/** 面が、どれも外を向くようにそろえる（輪を回す向きを、形ごとに気にしなくて済む）。中をのぞく形（裏地など）は、inside で、内を向かせる */
export function whole(shape: BufferGeometry, inside = false) {
  const p = shape.getAttribute('position'), index = shape.index, many = index ? index.count : p.count, at = (i: number) => (index ? index.getX(i) : i), mid = [0, 0, 0]; let volume = 0;
  for (let i = 0; i < p.count; i++) { mid[0] += p.getX(i) / p.count; mid[1] += p.getY(i) / p.count; mid[2] += p.getZ(i) / p.count; }
  for (let i = 0; i < many; i += 3) { const [a, b, c] = [at(i), at(i + 1), at(i + 2)].map(k => [p.getX(k) - mid[0], p.getY(k) - mid[1], p.getZ(k) - mid[2]]); volume += a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]); }
  if ((volume < 0) !== inside) { if (index) for (let i = 0; i < many; i += 3) { const k = index.getX(i); index.setX(i, index.getX(i + 1)); index.setX(i + 1, k); } else for (let i = 0; i < many; i += 3) for (let j = 0; j < 3; j++) { const a = p.array as Float32Array, k = a[i * 3 + j]; a[i * 3 + j] = a[(i + 1) * 3 + j]; a[(i + 1) * 3 + j] = k; } shape.computeVertexNormals(); }
  return shape;
}
/** 外を向いた部品 1 つ */
export const piece = (shape: BufferGeometry, tint: Parameters<typeof bit>[1], place: Parameters<typeof bit>[2] = {}, gloss = 0.12, metal = 0) => bit(whole(shape), tint, place, gloss, metal);
/** 角の丸い四角の輪。a は 0〜1、n が大きいほど四角い */
export const ring = (a: number, n: number) => { const [c, s] = [Math.cos(a * TAU), Math.sin(a * TAU)]; return [Math.sign(c) * Math.abs(c) ** (2 / n), Math.sign(s) * Math.abs(s) ** (2 / n)]; };
/** 糸のひと縫い：真ん中がふくらんだ、細い棒。from から to へ、out のほうへ少し浮く */
export const stitch = (from: Vector3Tuple, to: Vector3Tuple, thick: number, rise = 0) => loft(8, 7, (t, a) => {
  const d = to.map((v, i) => v - from[i]), l = Math.hypot(...d) || 1, [x, y, z] = d.map(v => v / l), up: Vector3Tuple = Math.abs(y) < 0.9 ? [-z, 0, x] : [0, z, -y], k = Math.hypot(...up) || 1, u = up.map(v => v / k), v = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]], r = thick * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 6)), [c, s] = [Math.cos(a * TAU) * r, Math.sin(a * TAU) * r];
  return [0, 1, 2].map(i => from[i] + d[i] * t + u[i] * c + v[i] * s + (i === 2 ? rise * Math.sin(Math.PI * t) : 0)) as Vector3Tuple;
});
