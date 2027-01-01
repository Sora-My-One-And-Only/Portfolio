import { BufferAttribute, type BufferGeometry, Color, Group, Vector3, type Vector3Tuple } from 'three';
import { clay, type Lump } from '../clay';
import { ring, stitch } from '../kirby/kit';
import { clamp, fbm, mix, ramp } from '../maths';
import { bit, fuse, lathe, loft, lump, solid, taper } from '../parts';
import { peltOn } from '../pelt';
import { bow } from './door';
import { mesh } from './kit';
import type { Skins } from './skins';

const [FUR, PALE, PINK, THREAD] = ['#75685a', '#8b7d6b', '#6d4a41', '#1a110c'];
const BODY: Lump[] = [
  { a: [0, 0.300, 0], r: 0.146, size: [1, 1.08, 0.90], color: FUR }, { a: [0, 0.300, 0.030], r: 0.120, size: [0.86, 1.05, 0.95], color: PALE, k: 0.02 }, { a: [0, 0.435, 0], r: 0.094, color: FUR, k: 0.08 }, { a: [0.068, 0.215, 0.002], r: 0.088, color: FUR, twin: true, k: 0.05 }, { a: [0, 0.50, 0], b: [0, 0.54, 0], r: 0.056, color: FUR, k: 0.04 },
  { a: [0.076, 0.19, 0.01], b: [0.084, 0.06, 0.018], r: 0.058, r2: 0.050, color: FUR, twin: true, k: 0.03 }, { a: [0.088, 0.040, 0.066], r: 0.050, size: [0.98, 0.78, 1.85], color: FUR, twin: true, k: 0.03 }, { a: [0, 0.235, -0.145], r: 0.044, color: PALE, k: 0.02 },
];
const HEAD: Lump[] = [
  { a: [0, 0.116, 0], r: 0.120, size: [1.02, 1.0, 0.96], color: FUR }, { a: [0.050, 0.070, 0.046], r: 0.070, color: FUR, twin: true, k: 0.05 }, { a: [0, 0.064, 0.084], r: 0.050, size: [1.2, 0.86, 0.92], color: PALE, k: 0.035 }, { a: [0.050, 0.196, -0.006], b: [0.058, 0.228, -0.008], r: 0.030, r2: 0.020, color: FUR, twin: true, k: 0.055 },
];
const ARM: Lump[] = [{ a: [0, 0, 0], b: [0, -0.20, 0.012], r: 0.036, r2: 0.041, color: FUR }, { a: [0, -0.226, 0.016], r: 0.050, size: [0.96, 1, 0.98], color: FUR, k: 0.03 }];
/** 毛の質感が読む、体の上の場所（uv と glim の x）と、毛の残りぐあい（glim の y）。よく抱かれた所（worn）と、ところどころが、すり切れている */
function skinned(shape: BufferGeometry, worn: (x: number, y: number, z: number) => number) { const p = shape.getAttribute('position'), uv = new Float32Array(p.count * 2), rest = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)], spots = ramp(0.60, 0.70, fbm(y * 13 + z * 9 + 40, x * 12 - z * 7 + 9, 5)); uv.set([x, y], i * 2); rest.set([z, clamp((1 - spots * 0.94) * (1 - worn(x, y, z)), 0.0, 1)], i * 2); } shape.setAttribute('uv', new BufferAttribute(uv, 2)); shape.setAttribute('glim', new BufferAttribute(rest, 2)); return shape; }
/** いちばん手前の面の、奥行き */
function front(shape: BufferGeometry, x: number, y: number, near = 0.008) { const p = shape.getAttribute('position'); let z = -9; for (let i = 0; i < p.count; i++) if (Math.abs(p.getX(i) - x) < near && Math.abs(p.getY(i) - y) < near) z = Math.max(z, p.getZ(i)); return z; }
/** 長い耳。fold は、折れる角度（中の針金が、折れている） */
function ear(s: number, fold: number) {
  const long = 0.475, rows = 46, spine: [number, number, number][] = [[0, 0, 0]]; for (let i = 1; i <= rows; i++) { const t = i / rows, a = fold * ramp(0.50, 0.68, t), [x, y] = spine[i - 1], d = long / rows; spine.push([x + s * Math.sin(a + 0.10 * t) * d, y + Math.cos(a) * d, a]); }
  const c = new Color(), shape = loft(rows, 26, (t, k) => { const [u, v] = ring(k, 2), [x, y, a] = spine[Math.round(t * rows)], end = Math.sqrt(clamp(1 - ((t - 0.72) / 0.28) ** 2 * +(t > 0.72))), w = mix(0.022, 0.054, ramp(0, 0.55, t)) * end, thick = mix(0.017, 0.0085, ramp(0, 0.3, t)) * end, cup = (1 - u * u) * 0.018 * ramp(0.02, 0.2, t) * end; return [x + u * w * Math.cos(a), y - s * u * w * Math.sin(a), v * thick - cup - 0.05 * t * t + 0.055 * ramp(0.52, 0.9, t) * Math.min(1, fold)]; });
  const p = shape.getAttribute('position'), paint = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const k = (i % 26) / 26, [u, v] = ring(k, 2), inner = v > 0 ? ramp(0.92, 0.74, Math.abs(u)) * ramp(0.05, 0.16, Math.floor(i / 26) / rows) : 0; c.set(FUR).lerp(new Color(PINK), inner).toArray(paint, i * 3); }
  shape.setAttribute('color', new BufferAttribute(paint, 3)); skinned(shape, () => 0.3); const nap = shape.getAttribute('glim'); for (let i = 0; i < p.count; i++) { const [u, v] = ring((i % 26) / 26, 2), t = Math.floor(i / 26) / rows; if (v > -0.1) nap.setY(i, nap.getY(i) * ramp(0.78, 1.0, Math.abs(u)) * ramp(1, 0.9, t)); } return shape;
}
export interface Pose { /** 頭：左右・うなずき・かしげ */ turn?: number; nod?: number; tilt?: number; /** 腕：左右それぞれ、横へ上げる角度 */ arms?: [number, number]; /** 前へ上げる角度 */ reach?: [number, number]; /** 耳の揺れ */ ears?: number; /** 体の傾き */ lean?: number }

/** 古い、耳の長いぬいぐるみ。足もとが原点で、+z を向く。高さは、耳の先まで 1.2 m */
export async function doll(skin: Skins, rest: () => Promise<void>) {
  const /** 地の布と、その上の毛 */ furry = (shape: BufferGeometry) => { const home = mesh(shape, skin.plush); peltOn(home, skin.nap); return [home]; };
  const all = new Group(), torso = new Group(), head = new Group(), ears: Group[] = [], arms: Group[] = [], body = skinned(lump(await clay(BODY, 0.0105, rest)), (x, y, z) => ramp(0.095, 0.03, Math.hypot(x, y - 0.29)) * +(z > 0) * 0.85), skull = skinned(lump(await clay(HEAD, 0.0088, rest)), (x, y, z) => Math.max(ramp(0.052, 0.024, Math.hypot(x, y - 0.058)), ramp(0.044, 0.030, Math.hypot(Math.abs(x) - 0.062, y - 0.128))) * +(z > 0) * 0.92), arm = skinned(lump(await clay(ARM, 0.009, rest)), (_, y) => ramp(-0.20, -0.25, y) * 0.8);
  torso.add(...furry(body)); head.position.set(0, 0.535, 0); head.add(...furry(skull));
  // 縫い目：おなかの真ん中と、顔
  const seam = (shape: BufferGeometry, line: [number, number][], thick: number, rise = 0.0016) => line.slice(1).map(([x, y], i) => { const [a, b] = line[i], z = (u: number, v: number): Vector3Tuple => [u, v, front(shape, u, v) + 0.0004]; return bit(stitch(z(a, b), z(x, y), thick, rise), THREAD, {}, 0.12); });
  const belly = Array.from({ length: 13 }, (_, i) => 0.185 + i * 0.022).flatMap((y, i) => { const w = 0.0085, k = i % 2 ? 1 : -1; return seam(body, [[-w, y - 0.004 * k], [w, y + 0.004 * k]], 0.0017); });
  torso.add(solid(fuse(belly), skin.bits));
  const nose = [0, 1, 2, 3, 4].flatMap(i => seam(skull, [[-0.017 + i * 0.0032, 0.080 - i * 0.0042], [0.017 - i * 0.0032, 0.080 - i * 0.0042]], 0.0022)), mouth = [...seam(skull, [[0, 0.062], [0, 0.044]], 0.0018), ...seam(skull, [[0, 0.044], [-0.014, 0.036], [-0.029, 0.037]], 0.0018), ...seam(skull, [[0, 0.044], [0.014, 0.036], [0.029, 0.037]], 0.0018)]; head.add(solid(fuse([...nose, ...mouth]), skin.bits));
  const button = lathe([[0.0005, -0.006], [0.026, -0.006], [0.0295, -0.002], [0.0295, 0.0035], [0.0255, 0.0072], [0.0195, 0.0056], [0.0005, 0.0050]], 40).rotateX(Math.PI / 2), cross = [-1, 1].map(k => taper([[-0.0098, -0.0098 * k, 0.0040], [0, 0, 0.0098], [0.0098, 0.0098 * k, 0.0040]], () => 0.0021, 10, 8));
  for (const s of [-1, 1]) {
    const eye = new Group(), [x, y, e] = [s * 0.062, 0.128, 0.022], z = (u: number, v: number) => front(skull, u, v, 0.009), way = new Vector3((z(x - e, y) - z(x + e, y)) / (2 * e), (z(x, y - e) - z(x, y + e)) / (2 * e), 1).normalize(); eye.position.set(x, y, z(x, y)).addScaledVector(way, 0.0075); eye.lookAt(new Vector3().copy(eye.position).add(way)); eye.add(mesh(bit(button, '#5a2f0e', {}, 0.90), skin.bits), mesh(cross.map(one => bit(one, THREAD, {}, 0.15)), skin.bits)); head.add(eye);
    const lop = new Group(); lop.position.set(s * 0.058, 0.222, -0.008); lop.rotation.z = -s * 0.10; lop.add(...furry(ear(s, s > 0 ? 1.9 : 0))); ears.push(lop); head.add(lop);
    const limb = new Group(); limb.position.set(s * 0.088, 0.445, 0.004); limb.add(...furry(arm)); arms.push(limb); torso.add(limb);
  }
  const collar = lathe([[0.056, -0.016], [0.066, -0.015], [0.070, 0], [0.066, 0.015], [0.056, 0.016]], 44).translate(0, 0.522, 0), tie = bow(false).map(one => one.scale(0.29, 0.29, 0.29).translate(0, 0.515, 0.072)), uv = collar.getAttribute('uv'); for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 0.42, uv.getY(i) * 0.05); collar.setAttribute('color', new BufferAttribute(new Float32Array(uv.count * 3).fill(1), 3)); torso.add(mesh([collar, ...tie], skin.satin));
  torso.add(head); all.add(torso); all.traverse(one => { one.frustumCulled = false; });
  return {
    all, head,
    set({ turn = 0, nod = 0, tilt = 0, arms: [a, b] = [0.16, 0.16], reach: [c, d] = [0, 0], ears: sway = 0, lean = 0 }: Pose) { torso.rotation.z = lean; head.rotation.set(nod, turn, tilt); arms[0].rotation.set(-c, 0, -a); arms[1].rotation.set(-d, 0, b); ears[0].rotation.set(sway * 0.6, 0, 0.10 + sway); ears[1].rotation.set(sway * 0.4, 0, -0.10 + sway * 0.8); },
  };
}
export type Doll = Awaited<ReturnType<typeof doll>>;
