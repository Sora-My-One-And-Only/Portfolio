import { CapsuleGeometry, CylinderGeometry, ExtrudeGeometry, Shape, SphereGeometry, TorusGeometry, type Vector3Tuple } from 'three';
import { loft } from '../parts';

type Two = [number, number];
export const ball = (r: number, wide = 20, high = 14) => new SphereGeometry(r, wide, high);
export const rod = (r: number, high: number, r2 = r, n = 20) => new CylinderGeometry(r2, r, high, n);
export const pill = (r: number, long: number) => new CapsuleGeometry(r, long, 5, 14);
export const ring = (r: number, thick: number, n = 34) => new TorusGeometry(r, thick, 9, n);
/** 平たい形に厚みを付ける。点の列（直線）か、Shape。縁は、少しだけ落とす。前は -z */
export function plate(points: Two[] | Shape, deep: number, edge = 0.006, holes: Two[][] = []) {
  const s = points instanceof Shape ? points : new Shape(); if (!(points instanceof Shape)) { points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); } for (const hole of holes) { const h = new Shape(); hole.forEach(([x, y], i) => (i ? h.lineTo(x, y) : h.moveTo(x, y))); h.closePath(); s.holes.push(h); }
  return new ExtrudeGeometry(s, { depth: Math.max(0.001, deep - edge * 2), bevelEnabled: edge > 0, bevelThickness: edge, bevelSize: edge, bevelSegments: 1, curveSegments: 12 }).translate(0, 0, edge - deep / 2);
}
/** 筒：半径と高さの組を、上から下へ。flat は、奥行きのつぶし方 */
export const sleeve = (rows: Two[], round = 18, flat = 1) => loft(rows.length - 1, round, (t, a) => { const [r, y] = rows[Math.round(t * (rows.length - 1))], w = a * Math.PI * 2; return [Math.cos(w) * r, y, -Math.sin(w) * r * flat]; }).scale(1, 1, 1);
/** だ円の輪（ラッパの縁）。a・b は半径、thick は太さ */
export const hoop = (a: number, b: number, thick: number, n = 44, bend: (x: number, y: number) => number = () => 0) => loft(n, 10, (t, k) => { const w = t * Math.PI * 2, v = k * Math.PI * 2, x = Math.cos(w), y = Math.sin(w), nx = x / a, ny = y / b, l = Math.hypot(nx, ny); return [x * a + nx / l * Math.cos(v) * thick, y * b + ny / l * Math.cos(v) * thick, bend(x * a, y * b) + Math.sin(v) * thick] as Vector3Tuple; });
