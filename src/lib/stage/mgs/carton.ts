import { BufferAttribute, BufferGeometry, CapsuleGeometry, CylinderGeometry, Group, type Material, SphereGeometry, TorusGeometry, Vector3 } from 'three';
import { shadowed } from '../doll';
import { clamp, fbm, mix, ramp } from '../maths';
import { bit, fuse, sole } from '../parts';
import { peltOn } from '../pelt';
import { strip } from '../strip';
import { KIND } from '../weave';
import type { Looks } from './looks';
import { C, CARTON, SLOT } from './tones';

const { w: W, d: D, h: H, thick: T } = CARTON, ROUND = 0.012, SIDES = [W, D, W, D], /** まわりの長さ。波は、これで割り切れる回数にして、1 周のつなぎ目をなくす */ TURN = Math.PI * 2 / (2 * (W + D));
type Row = [x: number, z: number, nx: number, nz: number, along: number];
/** まわり 1 周の点：角を、少しだけ丸めた四角。前（-z）の、向かって左から始まり、外から見て、右へ進む */
function round(): Row[] {
  const rows: Row[] = [], corners: [number, number, number][] = [[W / 2, -D / 2, 0], [-W / 2, -D / 2, 1], [-W / 2, D / 2, 2], [W / 2, D / 2, 3]]; let from = 0;
  corners.forEach(([x, z, i]) => {
    const long = SIDES[i], a = -Math.PI / 2 - i * Math.PI / 2, n = [Math.cos(a), Math.sin(a)], way = [n[1], -n[0]], flat = 14;
    for (let k = 0; k <= flat; k++) { const s = mix(ROUND, long - ROUND, k / flat); rows.push([x + way[0] * s, z + way[1] * s, n[0], n[1], from + s]); }
    for (let k = 1; k < 4; k++) { const b = a - k / 4 * Math.PI / 2, m = [Math.cos(b), Math.sin(b)], c = [x + way[0] * (long - ROUND) - n[0] * ROUND, z + way[1] * (long - ROUND) - n[1] * ROUND]; rows.push([c[0] + m[0] * ROUND, c[1] + m[1] * ROUND, m[0], m[1], from + long - ROUND + 2 * ROUND * k / 4]); }
    from += long;
  });
  const [x, z, nx, nz] = rows[0]; rows.push([x, z, nx, nz, from + ROUND]); return rows;
}
/** へこみと、ふくらみ（m）。上の折り目・角・穴のまわりは、まっすぐなまま */
function dented(along: number, y: number) {
  let s = along, i = 0; while (i < 3 && s > SIDES[i]) s -= SIDES[i++]; const u = clamp(s / SIDES[i]), v = y / H, edge = ramp(0, 0.16, Math.min(u, 1 - u)), top = ramp(1, 0.86, v), hole = ramp(0.02, 0.10, Math.hypot(Math.max(0, Math.abs(s - SIDES[i] / 2) - SLOT.half), y - SLOT.y) - SLOT.r);
  return (0.007 * Math.sin(Math.PI * u) * Math.sin(Math.PI * Math.min(1, v * 0.9 + 0.1)) + (fbm(s * 5.2 + i * 9, y * 5.2, 2, 3) - 0.5) * 0.026 * hole) * edge * top - 0.020 * (1 - edge) * ramp(0.30, 0, v) * [0.75, 0.2, 0.5, 0.35][(i + (u > 0.5 ? 1 : 0)) % 4];
}
interface Sheet { spot: number[]; uv: number[]; index: number[] }
const made = ({ spot, uv, index }: Sheet) => { const one = new BufferGeometry(), many = spot.length / 3; one.setAttribute('position', new BufferAttribute(new Float32Array(spot), 3)); one.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2)); one.setAttribute('color', new BufferAttribute(new Float32Array(many * 3).fill(1), 3)); one.setIndex(index); one.computeVertexNormals(); return one; };
const lattice = (cols: number, rows: number, at: (i: number, j: number) => [number, number, number, number, number], to: Sheet) => { const from = to.spot.length / 3; for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { const [x, y, z, u, v] = at(i, j); to.spot.push(x, y, z); to.uv.push(u, v); } for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = from + j * (cols + 1) + i, [b, c, d] = [a + 1, a + cols + 1, a + cols + 2]; to.index.push(a, b, c, b, d, c); } };
/** 箱の胴：4 面と、下の縁の切り口と、手を入れる穴の縁 */
function shell() {
  const ring = round(), to: Sheet = { spot: [], uv: [], index: [] }, rows = 16, low = (s: number) => 0.006 + 0.0022 * Math.sin(s * TURN * 5 + 1) + 0.0016 * Math.sin(s * TURN * 13);
  lattice(ring.length - 1, rows, (i, j) => { const [x, z, nx, nz, s] = ring[i], y = mix(low(s), H, j / rows), d = dented(s, y); return [x + nx * d, y, z + nz * d, s, y]; }, to);
  lattice(ring.length - 1, 1, (i, j) => { const [x, z, nx, nz, s] = ring[i], y = low(s), d = dented(s, y) - (1 - j) * T; return [x + nx * d, y, z + nz * d, s, 10 + 0.9 * j]; }, to);
  let from = 0; SIDES.forEach((long, i) => { const a = -Math.PI / 2 - i * Math.PI / 2, n = [Math.cos(a), Math.sin(a)], way = [n[1], -n[0]], half = (i % 2 ? W : D) / 2, turn = 44; lattice(turn, 1, (k, j) => { const b = k / turn * Math.PI * 2, x = Math.cos(b) * SLOT.r + Math.sign(Math.cos(b)) * SLOT.half, y = SLOT.y + Math.sin(b) * SLOT.r, d = half + dented(from + long / 2 + x, y) - (1 - j) * T; return [n[0] * d + way[0] * x, y, n[1] * d + way[1] * x, k / turn * (4 * SLOT.half + 6.28 * SLOT.r), 10 + 0.9 * j]; }, to); from += long; });
  return made(to);
}
/** ふたの 1 枚。折り目（v = 0）から、先（v = 1）まで。bite は、耳の通る切り欠き */
function flap(wide: number, deep: number, at: (u: number, v: number) => [number, number, number]) {
  const to: Sheet = { spot: [], uv: [], index: [] }, [c, r] = [22, 9], e = 0.02, p = new Vector3(), q = new Vector3(), n = new Vector3(); let side = 1; const over = (u: number, v: number) => { const o = at(u, v); p.set(...at(Math.min(1, u + e), v)).sub(q.set(...at(Math.max(0, u - e), v))); n.set(...at(u, Math.min(1, v + e))).sub(q.set(...at(u, Math.max(0, v - e)))); p.cross(n).normalize(); side = Math.sign(p.y); p.multiplyScalar(side * T); return [[o[0] + p.x, o[1] + p.y, o[2] + p.z], o] as [number, number, number][]; }; over(0.5, 0.5); const flip = side < 0;
  for (const k of [0, 1]) lattice(c, r, (i, j) => { const [u, v] = [((k === 1) !== flip ? 1 - i / c : i / c), j / r]; return [...over(u, v)[k], (u - 0.5) * wide, 5 + v * deep]; }, to);
  const rim: [number, number][] = [...Array.from({ length: r }, (_, j) => [0, j / r] as [number, number]), ...Array.from({ length: c }, (_, i) => [i / c, 1] as [number, number]), ...Array.from({ length: r + 1 }, (_, j) => [1, 1 - j / r] as [number, number])]; let far = 0, was: number[] | null = null; const run = rim.map(([u, v]) => { const o = at(u, v); if (was) far += Math.hypot(o[0] - was[0], o[1] - was[1], o[2] - was[2]); was = o; return far; });
  lattice(rim.length - 1, 1, (i, j) => [...over(...rim[i])[j ? 0 : 1], run[i], 10 + 0.9 * j], to); return made(to);
}
/** 箱の外側ぜんぶ（まわる部分）：胴・ふた・はがれかけた粘着テープ・赤い布の帯 */
function case_(looks: Looks) {
  const all = new Group(), lift = 0.235, long = (s: number, a: number) => flap(W - 0.006, D / 2 - 0.004, (u, v) => { const x = (u - 0.5) * (W - 0.006), t = v * (D / 2 - 0.004), b = a + 0.10 * Math.sin(u * 5 + s) * v + 0.16 * v * v, notch = Math.max(0, 1 - ((Math.abs(x) - 0.105) / 0.062) ** 2); return [s * x, H - 0.006 + Math.sin(b) * t * (1 + 0.10 * notch * v), s * (-D / 2 - 0.0005 + Math.cos(b) * t * (1 - 0.13 * notch * v))]; }), short = (s: number) => flap(D - 0.03, 0.20, (u, v) => { const z = (u - 0.5) * (D - 0.03), t = v * 0.20; return [s * (-W / 2 + 0.006 + Math.cos(-0.05) * t), H - 0.010 - 0.05 * t, -s * z]; });
  all.add(shadowed(shell(), looks.kraft), shadowed(long(1, lift * 0.78), looks.kraft), shadowed(long(-1, lift), looks.kraft), shadowed(short(1), looks.kraft), shadowed(short(-1), looks.kraft));
  const knot: [number, number, number] = [-W / 2 + 0.115, H - 0.066, -D / 2 - 0.026], belt = round().map(([x, z, nx, nz, s]) => ({ x, z, nx, nz, s })), rows = 7, wrap: Sheet = { spot: [], uv: [], index: [] };
  lattice(belt.length - 1, rows, (i, j) => { const { x, z, nx, nz, s } = belt[i], v = j / rows - 0.5, pinch = 1 - 0.45 * Math.exp(-(((s - (W - 0.115)) / 0.055) ** 2)), y = H - 0.066 + v * 0.066 * pinch + 0.004 * Math.sin(s * TURN * 4), out = 0.0045 + 0.0085 * Math.sqrt(1 - 4 * v * v * 0.98) + 0.0032 * Math.sin(v * 21 + Math.sin(s * TURN * 5) * 1.4 + s * TURN * 2) + dented(s, y) + 0.008 * (1 - pinch); return [x + nx * out, y, z + nz * out, 0.13, KIND.canvas]; }, wrap); const cloth = made(wrap), c = cloth.getAttribute('color'); for (let i = 0; i < c.count; i++) c.setXYZ(i, 0.37, 0.014, 0.010);
  all.add(shadowed(cloth, looks.scarf), shadowed(fuse([bit(new SphereGeometry(0.026, 16, 12), '#a51a12', { at: knot, size: [1.0, 1.2, 0.75], turn: [0, 0, 0.3] }, 0.13, KIND.canvas)]), looks.scarf));
  // 結び目から下がる 2 本の端。風になびく
  const tails = [0, 1].map(() => { const one = strip(16, 6), m = shadowed(one.shape, looks.ribbon); m.frustumCulled = false; all.add(m); return one; });
  return { all, knot, tails };
}
export interface CartonPose {
  /** 耳の出方（0 で箱の中、1 で立つ）・左右の倒れ（-1 前 … 1 うしろ）・開き */ ears: [number, number]; tip?: [number, number]; spread?: number;
  /** 目：0 で閉じる（いない）、1 で開く。look は、見ている向き（-1〜1） */ eyes: number; look: [number, number];
  /** 箱の、足もとからの高さ（m）・前後の傾き・左右の傾き・箱だけの回り */ lift: number; pitch?: number; roll?: number; spin?: number; /** 足の、左右の上がり（m） */ step?: [number, number]; /** 風（箱から見た向き） */ wind: [number, number, number];
}
export const REST: CartonPose = { ears: [1, 1], eyes: 1, look: [0, 0], lift: 0.012, wind: [0, 0, 0] };

/** 箱をかぶった兔。前は -z、足もとが原点。箱（spin で回る）と、中の兔（耳・目・足）は、別々に動く */
export function carton(looks: Looks) {
  const all = new Group(), body = new Group(), inner = new Group(), box = case_(looks); all.add(body); body.add(box.all, inner);
  const ears = [0, 1].map(() => { const one = strip(18, 7), m = shadowed(one.shape, looks.ear); m.frustumCulled = false; const c = one.shape.getAttribute('color'); for (let i = 0; i < c.count; i++) c.setXYZ(i, 0.80, 0.755, 0.685); inner.add(m); peltOn(m, looks.down); return one; });
  // 目：黒い眼帯に赤いばつ、もう片方は、白いばつの縫い目
  const cross = (x: number, tint: string) => [-1, 1].map(k => bit(new CapsuleGeometry(0.0062, 0.030, 4, 10), tint, { at: [x, 0, -0.012], turn: [0, 0, k * 0.785] }, 0.30)), eyes = new Group(), lid = shadowed(fuse([bit(new CylinderGeometry(0.036, 0.037, 0.012, 28).rotateX(Math.PI / 2), '#050505', { at: [-0.052, 0, 0] }, 0.55), bit(new CylinderGeometry(0.043, 0.045, 0.012, 6).rotateX(Math.PI / 2), '#0a0807', { at: [0.052, 0.002, 0.002], turn: [0, 0, 0.2] }, 0.35, KIND.leather), ...cross(-0.052, '#f6f3ea')]), looks.eye), red = shadowed(fuse(cross(0.052, '#e02818')), looks.eye); eyes.add(lid, red); eyes.position.set(0, SLOT.y, -D / 2 + 0.050); inner.add(eyes);
  const shade = shadowed(fuse([bit(new SphereGeometry(0.17, 24, 18), '#4d4335', { at: [0, SLOT.y - 0.02, -0.075], size: [1.25, 1, 1] })]), looks.dark as Material); shade.castShadow = false; inner.add(shade);
  const boots = [-1, 1].map(s => { const one = shadowed(fuse([bit(new CapsuleGeometry(0.052, 0.086, 6, 16).rotateX(Math.PI / 2), C.hide, { at: [0, 0.052, -0.045], size: [1, 0.9, 1] }, 0.42, KIND.leather), bit(new SphereGeometry(0.056, 16, 12), '#38231a', { at: [0, 0.050, -0.100], size: [1.04, 0.84, 0.86] }, 0.5, KIND.leather), bit(new CylinderGeometry(0.058, 0.062, 0.13, 20), C.hide, { at: [0, 0.118, 0] }, 0.42, KIND.leather), bit(new CylinderGeometry(0.066, 0.060, 0.16, 20), C.olive, { at: [0, 0.250, 0] }, 0.12, KIND.canvas), bit(new TorusGeometry(0.060, 0.010, 8, 26).rotateX(Math.PI / 2), '#6c6a48', { at: [0, 0.182, 0] }, 0.12, KIND.canvas), ...[0, 1, 2].map(i => bit(new CapsuleGeometry(0.0042, 0.042, 4, 8).rotateZ(Math.PI / 2), C.bone, { at: [0, 0.100 - i * 0.011, -0.040 - i * 0.020] }, 0.2)), bit(sole(0.232, 0.116, 0.022), '#0d0c0b', { at: [0, 0.023, -0.045] }, 0.18)]), looks.kit); one.position.set(s * 0.105, 0, -0.085); one.rotation.y = -s * 0.16; all.add(one); return one; });
  const way = new Vector3(), wind = new Vector3();
  return {
    all, body, eyes, box: box.all, boots,
    pose({ ears: up, tip = [0, 0], spread = 1, eyes: open, look, lift, pitch = 0, roll = 0, spin = 0, step = [0, 0], wind: blow }: CartonPose, time: number) {
      body.position.y = lift; body.rotation.set(pitch, 0, roll, 'YXZ'); box.all.rotation.y = spin; wind.set(...blow); boots.forEach((one, i) => { one.position.y = step[i]; one.rotation.x = step[i] * 2.4; });
      eyes.visible = open > 0.02; eyes.scale.set(1, Math.max(0.05, open), 1); eyes.position.x = -look[0] * 0.020; eyes.position.y = SLOT.y + look[1] * 0.007;
      ears.forEach((one, i) => { const s = i ? 1 : -1, k = up[i], lean = tip[i]; one.bend([s * 0.098, H - 0.05 - (1 - k) * 0.50, 0.004], 0.50, (t, out) => { out.set(s * (0.10 + 0.34 * t * t) * spread, 1, 0.05 + lean * (0.15 + 0.9 * t) + 0.24 * t * t); out.addScaledVector(wind, t * t * 1.1); out.x += Math.sin(time * 1.7 + i * 2.1 - t * 2.4) * 0.05 * t; }, (_, side) => side.set(1, 0, s * 0.42), t => (0.070 + 0.062 * Math.sin(Math.min(1, t * 1.12) * Math.PI * 0.62)) * Math.sqrt(Math.max(0, 1 - ramp(0.55, 1, t) ** 2 * 0.985)), t => 0.024 * (1 - 0.7 * t)); });
      const flat = new Vector3(...blow).applyAxisAngle(way.set(0, 1, 0), -spin);
      box.tails.forEach((one, i) => one.bend([box.knot[0] + (i ? 0.012 : -0.006), box.knot[1] - 0.012, box.knot[2] - 0.004], i ? 0.21 : 0.27, (t, out) => { const wave = Math.sin(time * (3.1 + i * 0.7) - t * 5.2 + i * 1.7); out.set((i ? -0.22 : 0.16) + flat.x * 1.5 * (0.4 + t) + wave * 0.20 * t * (0.3 + Math.hypot(flat.x, flat.z)), -1 + 0.6 * Math.min(1, Math.hypot(flat.x, flat.z)) * t, -0.10 * (1 - t) + flat.z * 0.6 - 0.05); }, (t, side) => side.set(1, 0.15, (i ? 0.5 : -0.35) + 0.5 * Math.sin(time * 2.3 + t * 3 + i)), t => (0.030 + 0.044 * t) * (t > 0.94 ? (1 - t) * 14 + 0.16 : 1), t => 0.010 * Math.sin(t * 9 + i * 2)));
    },
    drop() { all.traverse(one => { (one as { geometry?: BufferGeometry }).geometry?.dispose(); }); },
  };
}
export type Carton = ReturnType<typeof carton>;
