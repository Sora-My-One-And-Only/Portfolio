import { BoxGeometry, type BufferGeometry, CatmullRomCurve3, CylinderGeometry, Group, LatheGeometry, Mesh, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3, type Vector3Tuple } from 'three';
import { dice } from '../maths';
import { bit, fuse, taper } from '../parts';
import { DoubleSide, stuff } from './look';

const [CHEESE, CRUST, MEAT, OLIVE, CARD] = ['#e39a2c', '#a8642a', '#8f1d12', '#17190f', '#b99a6c'];
/** ぴざ 1 切れ。とがった先が原点、耳のほうが +z */
function wedge(seed: number, turn = 0) {
  const r = 0.17, dot = (a: number, d: number): Vector3Tuple => [Math.sin(a) * d, 0.0085, Math.cos(a) * d], parts = [bit(new CylinderGeometry(r, r, 0.012, 9, 1, false, 0.02, Math.PI / 3 - 0.04), CHEESE, {}, 0.55), bit(new TorusGeometry(r - 0.004, 0.0165, 8, 12, Math.PI / 3 - 0.04).rotateZ(Math.PI / 6 + 0.02).rotateX(Math.PI / 2), CRUST, { at: [0, 0.004, 0], size: [1, 0.9, 1] }, 0.3)];
  for (let i = 0; i < 3; i++) parts.push(bit(new CylinderGeometry(0.021, 0.021, 0.006, 14), MEAT, { at: dot(0.24 + i * 0.29, 0.085 + 0.045 * dice(seed, i)) }, 0.5));
  parts.push(bit(new TorusGeometry(0.0095, 0.0045, 6, 12).rotateX(Math.PI / 2), OLIVE, { at: dot(0.5, 0.055) }, 0.7)); const one = fuse(parts); one.rotateY(turn); return one;
}
/** ぴざの箱（中に 5 切れ）と、手に持つ 1 切れ */
export function pizza() {
  const card = stuff({ bump: '0.0008 * n3(vSpot * 60.0)' }), slice = new Mesh(wedge(1, -Math.PI / 6), card), box = new Group(), lid = new Group(), w = 0.40, wall = (at: Vector3Tuple, size: Vector3Tuple) => bit(new BoxGeometry(...size), CARD, { at }, 0.2);
  box.add(new Mesh(fuse([wall([0, 0.004, 0], [w, 0.008, w]), wall([0, 0.024, w / 2], [w, 0.046, 0.006]), wall([0, 0.024, -w / 2], [w, 0.046, 0.006]), wall([w / 2, 0.024, 0], [0.006, 0.046, w]), wall([-w / 2, 0.024, 0], [0.006, 0.046, w]), ...[0, 1, 2, 3, 4].map(i => wedge(i + 3, i * Math.PI / 3 + 0.2).translate(0, 0.016, 0))]), card));
  lid.add(new Mesh(fuse([bit(new BoxGeometry(w + 0.012, 0.006, w + 0.012), CARD, { at: [0, 0, w / 2] }, 0.2), bit(new BoxGeometry(w + 0.012, 0.030, 0.005), CARD, { at: [0, -0.014, w + 0.005] }, 0.2), bit(new CylinderGeometry(0.105, 0.105, 0.002, 30), '#a3121c', { at: [0, 0.004, w / 2] }, 0.3), bit(new CylinderGeometry(0.062, 0.062, 0.002, 26), '#e9dfc8', { at: [0, 0.005, w / 2 + 0.018], size: [1.05, 1, 0.92] }, 0.3), ...[-1, 1].map(s => bit(new CylinderGeometry(0.018, 0.013, 0.002, 14), '#e9dfc8', { at: [s * 0.036, 0.005, w / 2 - 0.062], size: [0.8, 1, 2.9], turn: [0, s * 0.22, 0] }, 0.3))]), card)); lid.position.set(0, 0.052, -w / 2); box.add(lid);
  box.traverse(one => { if (one instanceof Mesh) one.castShadow = one.receiveShadow = true; }); slice.castShadow = true;
  return { box, lid, slice, card, drop() { [box, slice].forEach(all => all.traverse(one => { if (one instanceof Mesh) (one.geometry as BufferGeometry).dispose(); })); card.dispose(); } };
}
/** 両面とも、うさぎの顔の硬貨 */
export function coin(look = stuff({ bump: '0.0' })) {
  const face = (z: number) => [bit(new CylinderGeometry(0.019, 0.019, 0.003, 22).rotateX(Math.PI / 2), '#e2b45c', { at: [0, -0.008, z] }, 0.9, 1), ...[-1, 1].map(s => bit(new CylinderGeometry(0.0062, 0.0050, 0.003, 12).rotateX(Math.PI / 2), '#e2b45c', { at: [s * 0.0105, 0.0215, z], size: [1, 2.9, 1], turn: [0, 0, s * -0.16] }, 0.9, 1)), ...[-1, 1].map(s => bit(new CylinderGeometry(0.0045, 0.0045, 0.004, 12).rotateX(Math.PI / 2), '#40280a', { at: [s * 0.0075, -0.006, z * 1.12] }, 0.4))];
  const one = new Mesh(fuse([bit(new CylinderGeometry(0.052, 0.052, 0.006, 40).rotateX(Math.PI / 2), '#c08a35', {}, 0.82, 1), bit(new TorusGeometry(0.050, 0.0044, 8, 44), '#efc878', {}, 0.9, 1), ...face(0.0042), ...face(-0.0042)]), look); one.castShadow = true; return one;
}
/** 舞い落ちる羽根。many 枚。まん中の軸と、ところどころ割れた羽 */
export function plume(hex: string) {
  const rows = 16, cols = 5, shape = fuse([bit(new BoxGeometry(1, 1, 1, cols - 1, rows - 1, 1), hex, {}, 0.45)]), spot = shape.getAttribute('position'), uv = shape.getAttribute('uv');
  for (let i = 0; i < spot.count; i++) { const [u, v, w] = [spot.getX(i) * 2, spot.getY(i) + 0.5, spot.getZ(i)], wide = 0.052 * Math.sin(Math.min(1, v * 1.05 + 0.04) ** 0.72 * Math.PI) ** 0.8 * (v < 0.1 ? v * 6 : 1); spot.setXYZ(i, u * wide + 0.10 * v * v, (v - 0.5) * 0.42, w * 0.003 + u * u * wide * 0.35 + 0.05 * v * v); uv.setXY(i, u, v); }
  shape.computeVertexNormals(); return shape;
}
export const plumage = () => stuff({ side: DoubleSide, paint: 'float u = vStuff.x, v = vStuff.y, side = sign(u); if (abs(u) > 0.12) { float cut = fract(v * 6.0 + side * 0.21 - abs(u) * 0.35); if (cut < 0.10 * abs(u) * step(0.18, v)) discard; } float barb = 0.5 + 0.5 * sin((v - abs(u) * 0.16) * 420.0); diffuseColor.rgb *= 0.60 + 0.45 * abs(u) + 0.22 * barb; if (abs(u) < 0.07) diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.62, 0.66, 0.72), 0.55); gloss = 0.42; metal = 0.0;' });

/** 昔ながらの、黒い電話。受話器は、別に動く */
export function phone(look = stuff()) {
  const base = new Group(), hand = new Group(), B = '#0b0c10', G = '#c79a4a', prong = (x: number, z: number) => bit(new CylinderGeometry(0.008, 0.011, 0.036, 10), G, { at: [x, 0.128, z] }, 0.85, 1);
  const body = new LatheGeometry([[0.0, 0.118], [0.052, 0.116], [0.074, 0.100], [0.094, 0.050], [0.112, 0.020], [0.116, 0.004], [0.110, 0.0]].map(([x, y]) => new Vector2(x, y)).reverse(), 4, Math.PI / 4).toNonIndexed(); body.computeVertexNormals();
  base.add(new Mesh(fuse([bit(body, B, { size: [1.18, 1, 1] }, 0.86), bit(new CylinderGeometry(0.060, 0.064, 0.012, 34), G, { at: [0, 0.074, 0.076], turn: [0.98, 0, 0] }, 0.85, 1), bit(new CylinderGeometry(0.052, 0.052, 0.014, 34), B, { at: [0, 0.077, 0.079], turn: [0.98, 0, 0] }, 0.8), ...Array.from({ length: 10 }, (_, i) => { const a = 0.9 + i * 0.50, [x, y] = [Math.sin(a) * 0.038, Math.cos(a) * 0.038]; return bit(new CylinderGeometry(0.0078, 0.0078, 0.004, 12), '#e8dfca', { at: [x, 0.077 + 0.008 * Math.cos(0.98) - y * Math.sin(0.98) * -1, 0.079 + 0.008 * Math.sin(0.98) - y * Math.cos(0.98) * 1], turn: [0.98, 0, 0] }, 0.4); }), prong(-0.052, -0.018), prong(0.052, -0.018), prong(-0.052, 0.020), prong(0.052, 0.020)]), look));
  hand.add(new Mesh(fuse([bit(taper([[-0.115, 0, 0], [-0.065, 0.026, 0], [0.065, 0.026, 0], [0.115, 0, 0]], () => 0.0145, 22, 12), B, {}, 0.86), ...[-1, 1].flatMap(s => [bit(new CylinderGeometry(0.024, 0.033, 0.034, 22), B, { at: [s * 0.116, -0.012, 0], turn: [0, 0, s * 0.16] }, 0.86), bit(new CylinderGeometry(0.0335, 0.0335, 0.006, 22), G, { at: [s * 0.1135, -0.030, 0], turn: [0, 0, s * 0.16] }, 0.85, 1)])]), look));
  [base, hand].forEach(all => all.traverse(one => { if (one instanceof Mesh) one.castShadow = one.receiveShadow = true; })); return { base, hand };
}
/** 受話器と電話をつなぐ、よじれた線 */
/** 消火栓：赤い鉄。上に、ぴざの箱が載っている */
export function hydrant(look = stuff({ bump: '0.0016 * n3(vSpot * 70.0) + 0.0008 * n3(vSpot * 190.0)' })) {
  const red = '#8f0f1c', iron = '#2b2f38', brass = '#a8813a', drum = (r: number, h: number, y: number, tint = red, n = 28) => bit(new CylinderGeometry(r, r, h, n), tint, { at: [0, y, 0] }, 0.62, 0.15), side = (at: Vector3Tuple, turn: Vector3Tuple, r: number, long: number) => [bit(new CylinderGeometry(r, r * 1.05, long, 24), red, { at, turn }, 0.62, 0.15), bit(new CylinderGeometry(r * 1.24, r * 1.24, 0.028, 24), iron, { at: [at[0] + Math.sign(at[0]) * long / 2, at[1], at[2] + Math.sign(at[2]) * long / 2], turn }, 0.55, 0.8), bit(new CylinderGeometry(r * 0.38, r * 0.38, 0.05, 5), brass, { at: [at[0] + Math.sign(at[0]) * (long / 2 + 0.03), at[1], at[2] + Math.sign(at[2]) * (long / 2 + 0.03)], turn }, 0.6, 1)];
  const body = new LatheGeometry([[0.150, 0], [0.150, 0.045], [0.112, 0.060], [0.106, 0.30], [0.112, 0.545], [0.146, 0.555], [0.146, 0.600], [0.122, 0.612], [0.112, 0.665], [0.082, 0.712], [0.040, 0.735], [0.0, 0.738]].map(([x, y]) => new Vector2(x, y)), 36), bolts = Array.from({ length: 8 }, (_, i) => { const a = i / 8 * Math.PI * 2; return bit(new CylinderGeometry(0.011, 0.011, 0.07, 6), iron, { at: [Math.cos(a) * 0.131, 0.578, Math.sin(a) * 0.131] }, 0.55, 0.9); });
  const one = new Mesh(fuse([bit(body, red, {}, 0.62, 0.15), drum(0.128, 0.022, 0.10), ...bolts, bit(new CylinderGeometry(0.034, 0.038, 0.045, 5), brass, { at: [0, 0.752, 0] }, 0.6, 1), ...side([0.145, 0.42, 0], [0, 0, Math.PI / 2], 0.046, 0.09), ...side([-0.145, 0.42, 0], [0, 0, Math.PI / 2], 0.046, 0.09), ...side([0, 0.39, 0.15], [Math.PI / 2, 0, 0], 0.060, 0.09)]), look); one.castShadow = one.receiveShadow = true; return one;
}
export function cord(from: Vector3, to: Vector3) { const at: Vector3[] = [], n = 90; for (let i = 0; i <= n; i++) { const t = i / n, sag = Math.sin(t * Math.PI) * 0.10; at.push(new Vector3().lerpVectors(from, to, t).add(new Vector3(Math.cos(i * 0.95) * 0.008, Math.sin(i * 0.95) * 0.008 - sag, 0))); } return bit(new TubeGeometry(new CatmullRomCurve3(at), n * 2, 0.0028, 5), '#0b0c10', {}, 0.7); }
/** 顔にかぶせた雑誌（開いたまま、伏せてある） */
export function magazine(look = stuff()) {
  const half = (s: number) => [bit(new BoxGeometry(0.165, 0.008, 0.235), '#d9d2c2', { at: [s * 0.081, -0.008 - 0.012, 0], turn: [0, 0, s * -0.24] }, 0.3), bit(new BoxGeometry(0.170, 0.003, 0.242), s > 0 ? '#9c0f1c' : '#151923', { at: [s * 0.083, -0.013, 0], turn: [0, 0, s * -0.24] }, 0.55), bit(new BoxGeometry(0.120, 0.002, 0.030), '#e9e3d2', { at: [s * 0.083, -0.0105, -0.085], turn: [0, 0, s * -0.24] }, 0.4), ...[0, 1, 2].map(i => bit(new BoxGeometry(0.105 - i * 0.02, 0.002, 0.008), s > 0 ? '#f2b83c' : '#c9d3e0', { at: [s * 0.083, -0.0105, 0.060 + i * 0.016], turn: [0, 0, s * -0.24] }, 0.4))];
  const one = new Mesh(fuse([...half(-1), ...half(1), bit(new SphereGeometry(0.040, 18, 12), '#e9e3d2', { at: [0.083, -0.022, -0.012], size: [1, 0.35, 0.92], turn: [0, 0, -0.24] }, 0.4), ...[-1, 1].map(k => bit(new SphereGeometry(0.012, 10, 8), '#e9e3d2', { at: [0.083 + k * 0.020, -0.019 - k * 0.005, -0.058], size: [1, 0.5, 2.4], turn: [0, 0, -0.24] }, 0.4))]), look); one.castShadow = true; return one;
}
