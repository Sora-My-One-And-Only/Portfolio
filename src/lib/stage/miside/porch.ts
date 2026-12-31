import { type BufferGeometry, Color, ExtrudeGeometry, Group, InstancedMesh, Matrix4, MeshBasicMaterial, PlaneGeometry, Quaternion, Shape, SphereGeometry, TorusGeometry, Vector3, type Vector3Tuple } from 'three';
import { bit, slab, taper } from '../parts';
import { discard, shaded } from './carts';
import type { Looks } from './looks';
import { trimming } from './shell';
import { C } from './tones';
import { heartShape } from './window';

/** 表紙の戸口。原点は、戸口の下の真ん中で、手前が +z */
export const DOOR = { w: 1.06, h: 2.04 } as const;
/** 小さな電球を、ひもでつないだ飾り。points は、ひものたどる点 */
export function bulbs(looks: Looks, points: Vector3Tuple[], many: number, power = 2.2) {
  const all = new Group(), far = points.map((one, i) => (i ? Math.hypot(...one.map((n, k) => n - points[i - 1][k])) : 0)), long = far.reduce((a, b) => a + b, 0), at = (t: number): Vector3Tuple => { let left = t * long; for (let i = 1; i < points.length; i++) { if (left <= far[i] || i === points.length - 1) { const k = far[i] ? left / far[i] : 0; return points[i].map((n, a) => points[i - 1][a] + (n - points[i - 1][a]) * Math.min(1, k)) as Vector3Tuple; } left -= far[i]; } return points[0]; };
  shaded(all, looks.candy, bit(taper(points, () => 0.0034, points.length * 10, 5), '#6a2f66', {}, 0.3)); const look = new MeshBasicMaterial(), one = new InstancedMesh(new SphereGeometry(0.0165, 14, 10), look, many), m = new Matrix4(), size = new Vector3(1, 1.32, 1), flat = new Quaternion(), tints = ['#ffc58a', '#ff9db0', '#ffe2b8', '#d9b2f5'].map(hex => new Color(hex).multiplyScalar(power)); const caps: BufferGeometry[] = [];
  for (let i = 0; i < many; i++) { const [x, y, z] = at((i + 0.5) / many); one.setMatrixAt(i, m.compose(new Vector3(x, y - 0.030, z + 0.004), flat, size)); one.setColorAt(i, tints[i % 4]); caps.push(bit(new SphereGeometry(0.0085, 8, 6), '#6a2f66', { at: [x, y - 0.008, z + 0.003], size: [1, 1.5, 1] }, 0.4)); } one.frustumCulled = false; shaded(all, looks.candy, ...caps); all.add(one); return { all, look, drop() { discard(all); look.dispose(); one.dispose(); } };
}

/** 部屋の裏側の壁と、開いた戸口。組み立てたものだと分かる、線や差しこみ口が見えている。戸の中は、くりぬいてあって、うしろに描いた部屋が見える */
export function porch(looks: Looks) {
  const all = new Group(), { w, h } = DOOR, T = 0.13, face = new Shape(), hole = new Shape(), [L, H] = [5.2, 3.6]; face.moveTo(-L, 0); face.lineTo(L, 0); face.lineTo(L, H); face.lineTo(-L, H); face.closePath(); hole.moveTo(-w / 2, 0); hole.lineTo(-w / 2, h); hole.lineTo(w / 2, h); hole.lineTo(w / 2, 0); hole.closePath(); face.holes.push(hole);
  const wall = bit(new ExtrudeGeometry(face, { depth: T, bevelEnabled: false }).translate(0, 0, -T), '#ffffff'), p = wall.getAttribute('position'), uv = wall.getAttribute('uv'); for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 1.18 + 0.32, p.getY(i) / 2.36 + 0.02); shaded(all, looks.plum, wall);
  const ground = bit(new PlaneGeometry(L * 2, 4).rotateX(-Math.PI / 2).translate(0, 0, 2 - T), '#ffffff'), g = ground.getAttribute('position'), gv = ground.getAttribute('uv'); for (let i = 0; i < g.count; i++) gv.setXY(i, g.getX(i) / 2.2 + 0.4, g.getZ(i) / 4.4 + 0.3); shaded(all, looks.plum, ground);
  // 戸口の枠：部屋の中と同じ、白い塗りの木
  const CASE: [number, number][] = [[0.004, 0], [0.026, 0.006], [0.030, 0.018], [0.030, 0.062], [0.044, 0.072], [0.046, 0.094], [0.036, 0.104], [0, 0.110]]; const side = (s: number) => bit(trimming(CASE, h + 0.02).rotateZ(s * -Math.PI / 2), C.paint, { at: [s * w / 2, (h + 0.02) / 2, 0] }, 0.46);
  shaded(all, looks.paint, side(1), side(-1), bit(trimming(CASE, w + 0.22), C.paint, { at: [0, h, 0] }, 0.46), ...[-1, 1].map(s => bit(slab(0.024, h, T + 0.04, 0.005), '#fbf0e9', { at: [s * (w / 2 + 0.004), h / 2, -T / 2] }, 0.42)), bit(slab(w + 0.02, 0.024, T + 0.04, 0.005), '#fbf0e9', { at: [0, h + 0.004, -T / 2] }, 0.42), bit(slab(w + 0.30, 0.036, 0.30, 0.012), '#f3e2da', { at: [0, 0.010, 0.06] }, 0.5));
  // 戸：外へ、いっぱいに開いている。桃色の鏡板に、心の形の窓
  const leaf = new Group(), [lw, lh] = [w - 0.03, h - 0.03]; leaf.position.set(w / 2 + 0.030, 0, 0.040); shaded(leaf, looks.paint, bit(slab(lw, lh, 0.044, 0.008), '#ee8aa0', { at: [-lw / 2, lh / 2 + 0.02, 0] }, 0.52), ...[[0.52, 0.72], [1.46, 0.84]].flatMap(([y, tall]) => [1, -1].map(k => bit(slab(lw - 0.24, tall, 0.018, 0.010), '#f4a3b3', { at: [-lw / 2, y, k * 0.020] }, 0.52)))); shaded(leaf, looks.candy, ...[1, -1].map(k => bit(heartShape(0.17, 0.030), '#fff6f0', { at: [-lw / 2, 1.50, k * 0.030], turn: [0, k < 0 ? Math.PI : 0, 0] }, 0.62))); shaded(leaf, looks.metal, ...[1, -1].map(k => bit(new SphereGeometry(0.034, 20, 14), C.brass, { at: [-lw + 0.075, 0.98, k * 0.062] }, 0.8, 0.92))); leaf.rotation.y = -1.98; all.add(leaf);
  // 呼び鈴と、部屋の番号の代わりの、心の札
  shaded(all, looks.candy, bit(slab(0.086, 0.150, 0.026, 0.012), '#fff6f0', { at: [-w / 2 - 0.27, 1.20, 0.012] }, 0.6), bit(new SphereGeometry(0.024, 20, 14), C.berry, { at: [-w / 2 - 0.27, 1.175, 0.026], size: [1, 1, 0.5] }, 0.7), bit(heartShape(0.030, 0.010), C.coral, { at: [-w / 2 - 0.27, 1.236, 0.026] }, 0.6)); shaded(all, looks.metal, bit(new TorusGeometry(0.030, 0.0045, 10, 30), C.brass, { at: [-w / 2 - 0.27, 1.175, 0.026] }, 0.8, 0.92));
  const y = h + 0.17, x = w / 2 + 0.17, lights = bulbs(looks, [[-x - 0.02, 0.62, 0.030], [-x + 0.004, 1.15, 0.038], [-x - 0.012, 1.70, 0.034], [-x, y, 0.036], [-x * 0.5, y - 0.055, 0.042], [0, y + 0.006, 0.036], [x * 0.5, y - 0.055, 0.042], [x, y, 0.036], [x + 0.012, 1.70, 0.034], [x - 0.004, 1.15, 0.038], [x + 0.02, 0.62, 0.030]], 34); all.add(lights.all);
  return { all, leaf, drop() { lights.drop(); discard(all); } };
}
