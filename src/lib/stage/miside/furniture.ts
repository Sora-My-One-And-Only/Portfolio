import { BufferAttribute, BufferGeometry, Group, Mesh, PlaneGeometry, SphereGeometry, type Vector3Tuple } from 'three';
import { bit, fuse, leaf, slab, taper } from '../parts';
import { peltOn } from '../pelt';
import { KIND } from '../weave';
import type { Looks } from './looks';
import { C, PANE, SEAT } from './tones';
import { heartShape } from './window';

/** 綿を詰めた、四角い袋。a・b は半分の幅と高さ、fat は半分の厚み。角はつまんだように尖り、辺は少し内へ引かれる */
export function pillow(a: number, b: number, fat: number, hex: string, kind: number, hearts = false, trim = '#fff4ec') {
  const n = 22, spot: number[] = [], index: number[] = [], at = (u: number, v: number, s: number): Vector3Tuple => { const pull = 0.075, x = a * u * (1 - pull * (1 - v * v) * u * u), y = b * v * (1 - pull * (1 - u * u) * v * v), e = Math.max(0, (1 - u * u) * (1 - v * v)), crease = 0.05 * Math.sin(u * 9 + v * 4) * (1 - e) + 0.05 * Math.sin(v * 11 - u * 5) * (1 - e); return [x, y, s * fat * e ** 0.40 * (1 + crease)]; };
  for (const s of [1, -1]) for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const f = (t: number) => Math.sin((t / n - 0.5) * Math.PI); spot.push(...at(f(i), f(j), s)); if (i < n && j < n) { const o = (s > 0 ? 0 : (n + 1) ** 2) + j * (n + 1) + i, [p, q, r] = [o + 1, o + n + 1, o + n + 2]; index.push(...(s > 0 ? [o, p, q, p, r, q] : [o, q, p, p, q, r])); } }
  const one = new BufferGeometry(); one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setIndex(index); one.computeVertexNormals();
  const ring: Vector3Tuple[] = []; for (const [u0, v0, du, dv] of [[-1, -1, 1, 0], [1, -1, 0, 1], [1, 1, -1, 0], [-1, 1, 0, -1]] as const) for (let k = 0; k < 5; k++) ring.push(at(u0 + du * k * 0.4, v0 + dv * k * 0.4, 0)); ring.push(ring[0]);
  return fuse([bit(one, hex, {}, hearts ? 0.4 : 0.12, kind), bit(taper(ring, () => 0.0085, 90, 7), trim, {}, 0.12, KIND.wool)]);
}
/** 4 つの抱き枕：標志の 4 文字と、同じ布 */
export const PILLOWS: { hex: string; kind: number; hearts: boolean; at: Vector3Tuple; turn: Vector3Tuple; size: [number, number, number] }[] = [
  { hex: C.knit, kind: KIND.knit, hearts: false, at: [-2.50, 0.665, 0.135], turn: [-0.24, 0.16, 0.10], size: [0.195, 0.190, 0.085] }, { hex: C.lilac, kind: KIND.canvas, hearts: true, at: [-2.14, 0.655, 0.185], turn: [-0.32, -0.10, -0.16], size: [0.185, 0.180, 0.085] },
  { hex: '#d81f57', kind: KIND.canvas, hearts: true, at: [-0.16, 0.660, 0.140], turn: [-0.24, 0.08, -0.10], size: [0.195, 0.188, 0.090] }, { hex: C.denim, kind: KIND.canvas, hearts: false, at: [0.22, 0.650, 0.185], turn: [-0.30, -0.18, 0.14], size: [0.178, 0.175, 0.080] },
];

/** 窓の下の、腰かけ：戸棚になっていて、いちばん左の戸だけ、開けてはいけない。上に、座布団と抱き枕と、編んだ毛布 */
export function furniture(looks: Looks) {
  const all = new Group(), put = (home: Group, look: Mesh['material'], ...parts: BufferGeometry[]) => { const one = new Mesh(fuse(parts), look); one.castShadow = one.receiveShadow = true; home.add(one); return one; }, { high, deep, wide } = SEAT, x = PANE.x, top = high - 0.075, w = (wide - 0.10) / 3;
  put(all, looks.paint, bit(slab(wide, top - 0.09, 0.02, 0.004), '#ecd3cc', { at: [x, (top + 0.09) / 2, 0.02] }, 0.3), bit(slab(wide, 0.030, deep, 0.008), C.paint, { at: [x, top - 0.015, deep / 2] }, 0.46), bit(slab(wide, 0.030, deep - 0.03, 0.006), C.paint, { at: [x, 0.105, deep / 2 - 0.02] }, 0.4), bit(slab(wide - 0.10, 0.09, 0.02, 0.004), '#e6cfc8', { at: [x, 0.045, deep - 0.07] }, 0.3),
    ...[0, 1, 2, 3].map(i => bit(slab(i % 3 ? 0.030 : 0.050, top - 0.09, deep - 0.012, 0.006), C.paint, { at: [x - wide / 2 + (i % 3 ? 0.05 + w * i : i ? wide - 0.025 : 0.025), (top + 0.09) / 2, deep / 2 - 0.006] }, 0.44)));
  // 戸：蝶番は左。鏡板と、心の形のつまみ
  const doors = [0, 1, 2].map(i => { const hinge = new Group(), h = top - 0.150; hinge.position.set(x - wide / 2 + 0.058 + w * i, 0.128 + h / 2, deep - 0.012); const wide_ = w - 0.024; put(hinge, looks.paint, bit(slab(wide_, h, 0.024, 0.006), '#faf0ea', { at: [wide_ / 2, 0, 0] }, 0.48), ...[[0.5, 0.5, 1, 0.026], [0.5, -0.5, 1, 0.026]].map(([, k]) => bit(slab(wide_ - 0.05, 0.030, 0.012, 0.004), C.paint, { at: [wide_ / 2, k * (h - 0.066), 0.014] }, 0.46)), ...[-1, 1].map(s => bit(slab(0.030, h - 0.036, 0.012, 0.004), C.paint, { at: [wide_ / 2 + s * (wide_ / 2 - 0.040), 0, 0.014] }, 0.46))); put(hinge, looks.metal, bit(heartShape(0.034, 0.016), C.brass, { at: [wide_ - 0.115, 0.006, 0.022] }, 0.80, 0.92)); all.add(hinge); return hinge; });
  put(all, looks.cloth, bit(slab(wide - 0.02, 0.085, deep - 0.01, 0.036), '#f6d3d0', { at: [x, top + 0.040, deep / 2 + 0.002] }, 0.12, KIND.canvas), ...[-1, 1].flatMap(s => [bit(taper([[x - wide / 2 + 0.03, top + 0.040 + s * 0.036, deep - 0.012], [x, top + 0.040 + s * 0.036, deep - 0.010], [x + wide / 2 - 0.03, top + 0.040 + s * 0.036, deep - 0.012]], () => 0.0065, 60, 7), C.berry, {}, 0.12, KIND.wool)]));
  const cushions = PILLOWS.map(({ hex, kind, hearts, at, turn, size }) => { const one = put(all, looks.cloth, pillow(...size, hex, kind, hearts)); one.position.set(...at); one.rotation.set(...turn); return one; });
  // 毛布：腰かけの右の端に掛けて、前へ垂らす。端に、房
  const back = 0.40, over = 0.34, long = back + over, drop = (v: number): [number, number] => { const s = v * long - back, r = 0.045; if (s < -r) return [high + 0.014, deep - r + 0.026 + (s + r)]; if (s < r * 0.57) { const a = (s + r) / (r * 1.57) * Math.PI / 2; return [high + 0.014 - r + Math.cos(a) * r, deep - r + 0.026 + Math.sin(a) * r]; } return [high + 0.012 - r - (s - r * 0.57), deep + 0.036 + 0.018 * Math.sin((s - 0.02) * 9)]; };
  const throw_ = (u: number, v: number): Vector3Tuple => { const [y, z] = drop(v), hang = Math.max(0, v * long - back) / over; return [-0.47 + (u - 0.5) * (0.46 + 0.03 * hang) + 0.012 * Math.sin(v * 9 + u * 4), y + 0.004 * Math.sin(u * 13), z + (0.010 + 0.016 * hang) * Math.cos(u * 16 + 0.6)]; };
  const fringe = Array.from({ length: 19 }, (_, i) => { const u = 0.02 + i / 18 * 0.96, [a, b, c] = throw_(u, 1); return bit(taper([[a, b + 0.004, c], [a + 0.004 * Math.sin(i * 3), b - 0.022, c + 0.004], [a + 0.006 * Math.sin(i * 5), b - 0.048, c + 0.002]], t => 0.0058 * (t < 0.2 ? 1.25 : 1), 6, 6), '#fbe6d8', {}, 0.12, KIND.wool); });
  put(all, looks.cloth, bit(leaf(throw_, 34, 40, 0.014), '#f0a08e', {}, 0.12, KIND.knit), ...fringe);
  // 心の形の敷物。先が、手前を向く
  const mat = new Mesh(bit(new PlaneGeometry(1.7, 1.6).rotateX(-Math.PI / 2), '#ffffff'), looks.felt), pile = peltOn(mat, looks.rug); mat.position.set(-0.86, 0.008, 1.55); mat.receiveShadow = true; void pile; all.add(mat);
  return { all, doors, cushions, mat, drop() { all.traverse(one => { if (one instanceof Mesh) (one.geometry as BufferGeometry).dispose(); }); } };
}
export type Furniture = ReturnType<typeof furniture>;
export const bead = (hex: string, at: Vector3Tuple, r: number) => bit(new SphereGeometry(r, 14, 10), hex, { at }, 0.6);
