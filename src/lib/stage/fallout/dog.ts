import { type BufferGeometry, CapsuleGeometry, CylinderGeometry, Group, type Material, SphereGeometry, TorusGeometry, type Vector3Tuple } from 'three';
import { clay } from '../clay';
import { shadowed } from '../doll';
import { bit, fuse, leaf, lump, slab, taper } from '../parts';
import { pelt, peltOn } from '../pelt';
import { stuff } from '../stuff';
import { KIND } from '../weave';
import type { Dresses } from './dress';

/** 毛の色分け。背中と頭のてっぺんは黒、胸と口もとは生成り、ほかは黄土色 */
const COAT = `vec3 coatOf(vec3 p, bool top) { float n = (n3(p * 11.0) - 0.5) * 0.09 + (n3(p * 31.0) - 0.5) * 0.04; vec3 sand = vec3(0.47, 0.245, 0.085), dark = vec3(0.040, 0.031, 0.027), pale = vec3(0.74, 0.57, 0.35);
  if (top) { vec3 c = mix(sand, dark, smoothstep(0.030, 0.062, p.y - abs(p.x) * 0.30 + p.z * 0.30 + n)); c = mix(c, pale, smoothstep(0.115, 0.150, -p.z + n - p.y * 0.35) * smoothstep(0.030, 0.004, p.y + n * 0.4)); return mix(c, pale, smoothstep(0.030, 0.012, length(vec2(abs(p.x) - 0.050, p.y - 0.068)) + n * 0.2) * step(p.z, 0.0)); }
  vec3 c = mix(sand, dark, smoothstep(0.02, 0.09, p.z + (p.y - 0.30) * 0.55 + n) * smoothstep(0.10, 0.20, p.y + n)); return mix(c, pale, smoothstep(0.10, 0.15, -p.z + n) * smoothstep(0.26, 0.34, p.y + n)); }`;
/** くわえてくる物：巻いた新聞・片方だけの室内ばき・にんじんの人形 */
const FOUND = [
  () => [bit(new CylinderGeometry(0.030, 0.030, 0.30, 22).rotateZ(Math.PI / 2), '#e4d6b0', {}, 0.1), bit(new CylinderGeometry(0.0315, 0.0315, 0.030, 22).rotateZ(Math.PI / 2), '#b8402a', {}, 0.3), ...[-0.085, 0.085].map(x => bit(new CylinderGeometry(0.0306, 0.0306, 0.022, 22).rotateZ(Math.PI / 2), '#4a4038', { at: [x, 0, 0] }, 0.1))],
  () => [bit(slab(0.25, 0.022, 0.095, 0.010), '#4a2c1c', { at: [0, -0.028, 0] }, 0.3, KIND.leather), bit(new SphereGeometry(0.052, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2), '#4fa793', { at: [0.062, -0.020, 0], size: [1.35, 1.1, 0.92] }, 0.1, KIND.wool), bit(new SphereGeometry(0.022, 14, 10), '#f0e2c2', { at: [0.090, 0.038, 0] }, 0.1, KIND.wool)],
  () => [bit(taper([[-0.13, 0, 0], [0, 0.006, 0], [0.12, 0, 0]], t => 0.012 + 0.030 * Math.sqrt(t), 20, 14), '#d5682a', {}, 0.12, KIND.wool), ...[-0.4, 0, 0.4].map(a => bit(new CapsuleGeometry(0.010, 0.060, 4, 8).translate(0, 0.036, 0), '#5a8f3c', { at: [0.125, 0, 0], turn: [a, 0, -Math.PI / 2] }, 0.1, KIND.wool))],
];

/** 兔の相棒の犬。お座りをしている。前は -z、足もとが原点、頭のてっぺんまで 0.86 m。体はひと続きの粘土の形で、首から上と、しっぽだけが動く */
export async function hound(rest: () => Promise<void>, make: Dresses, small: boolean) {
  const W = '#ffffff', { wear } = make, coat = (top: boolean) => `diffuseColor.rgb = coatOf(vSpot, ${top});`, base = (top: boolean) => stuff({ wear, head: COAT, shaded: 0.5, paint: `gloss = 0.14; metal = 0.0; ${coat(top)} diffuseColor.rgb *= 0.72;` });
  const fur = (top: boolean) => pelt({ wear, head: COAT, shaded: 0.5, long: top ? 0.015 : 0.026, layers: small ? 5 : 9, lie: 1.7, thick: 0.54, streak: 2.8, comb: top ? 'vec3(position.x * 0.8, -0.35, 1.0)' : 'vec3(0.0, -1.0, 0.45)', grow: top ? 'mix(0.45, 1.25, smoothstep(-0.16, 0.06, position.z))' : 'mix(0.45, 1.15, smoothstep(0.06, 0.32, position.y))', sheen: '#ffd9a8', paint: coat(top) });
  const looks = [base(false), base(true), fur(false), fur(true)] as const, kit = stuff({ wear, crumple: '0.55', fine: '1.35' });
  const trunk = lump(await clay([{ a: [0, 0.170, 0.165], r: 0.176, size: [1.04, 0.92, 1.04], color: W }, { a: [0, 0.24, 0.115], b: [0, 0.50, -0.055], r: 0.158, r2: 0.142, color: W, k: 0.09 }, { a: [0, 0.445, -0.110], r: 0.122, size: [1, 1.15, 0.9], color: W, k: 0.08 }, { a: [0.128, 0.150, 0.080], r: 0.112, size: [0.80, 1.06, 1.26], color: W, k: 0.06, twin: true }, { a: [0.150, 0.042, -0.095], r: 0.048, size: [0.95, 0.80, 1.75], color: W, k: 0.05, twin: true },
    { a: [0.078, 0.420, -0.120], b: [0.084, 0.080, -0.185], r: 0.054, r2: 0.041, color: W, k: 0.05, twin: true }, { a: [0.085, 0.040, -0.210], r: 0.049, size: [1.04, 0.78, 1.30], color: W, k: 0.03, twin: true }], 0.015, rest), 0.12, KIND.fur); await rest();
  // 頭：首の付け根が原点。片方の耳は、先が折れている
  const skull = lump(await clay([{ a: [0, -0.150, 0.045], b: [0, -0.020, 0.005], r: 0.112, r2: 0.100, color: W }, { a: [0, 0, 0], r: 0.132, size: [1.06, 0.95, 1.0], color: W, k: 0.05 }, { a: [0, -0.042, -0.100], b: [0, -0.048, -0.196], r: 0.060, r2: 0.047, color: W, k: 0.05 }, { a: [0.062, -0.040, -0.052], r: 0.064, color: W, k: 0.05, twin: true }, { a: [0, -0.092, -0.120], r: 0.040, size: [1.0, 0.55, 1.6], color: W, k: 0.02 },
    { a: [0.092, 0.150, 0.012], r: 0.078, size: [0.58, 1.22, 0.30], turn: [0.06, 0, -0.26], color: W, k: 0.03 }, { a: [-0.092, 0.118, 0.012], r: 0.060, size: [0.70, 1.05, 0.36], turn: [0.06, 0, 0.26], color: W, k: 0.03 }, { a: [-0.112, 0.158, -0.034], r: 0.056, size: [0.66, 0.42, 1.0], turn: [0.55, 0, 0.26], color: W, k: 0.02 }], 0.012, rest), 0.12, KIND.fur); await rest();
  const all = new Group(), neck = new Group(), head = new Group(), tail = new Group(), jaws = new Group(), body = shadowed(trunk, looks[0]), mug = shadowed(skull, looks[1]); peltOn(body, looks[2]); peltOn(mug, looks[3]); all.add(body, neck, tail); neck.position.set(0, 0.585, -0.070); neck.add(head); head.position.set(0, 0.150, -0.045); head.add(mug, jaws);
  head.add(shadowed(fuse([...[-1, 1].flatMap(s => [bit(new SphereGeometry(0.0185, 18, 14), '#0a0908', { at: [s * 0.053, 0.022, -0.119] }, 0.95), bit(new SphereGeometry(0.0042, 8, 6), '#ffffff', { at: [s * 0.053 - 0.005, 0.031, -0.1365] }, 0.6)]), bit(new SphereGeometry(0.0225, 18, 14), '#0b0a0a', { at: [0, -0.020, -0.243], size: [1.18, 0.82, 0.78] }, 0.85)]), kit));
  const tongue = shadowed(fuse([bit(leaf((u, v) => [(u - 0.5) * 0.042 * (1 - 0.35 * v * v), -0.096 - 0.052 * v * v, -0.150 - 0.055 * Math.sin(v * 1.5)] as Vector3Tuple, 8, 10, 0.006), '#c8524c', {}, 0.55)]), kit); head.add(tongue);
  // 首輪がわりの赤い布と、しっぽ
  neck.add(shadowed(fuse([bit(new TorusGeometry(0.128, 0.021, 10, 40).rotateX(Math.PI / 2 - 0.34), '#b23a26', { at: [0, -0.020, -0.010] }, 0.12, KIND.wool), bit(leaf((u, v) => [(u - 0.5) * 0.23 * (1 - v), -0.035 - 0.135 * v, -0.140 - 0.030 * Math.sin(v * 2.4) - 0.012 * Math.cos((u - 0.5) * 5)] as Vector3Tuple, 14, 10, 0.006), '#b23a26', {}, 0.12, KIND.wool)]), kit)); tail.position.set(0, 0.085, 0.300);
  const plume = lump(await clay([{ a: [0, 0, 0], b: [0, 0.050, 0.130], r: 0.040, r2: 0.052, color: W }, { a: [0, 0.050, 0.130], b: [0, 0.160, 0.215], r: 0.052, r2: 0.020, color: W, k: 0.03 }], 0.012, rest), 0.12, KIND.fur), brush = shadowed(plume, looks[0]); peltOn(brush, looks[2]); tail.add(brush);
  const finds = FOUND.map(one => { const it = shadowed(fuse(one()), kit); it.visible = false; it.position.set(0, -0.082, -0.196); jaws.add(it); return it; });
  return {
    all, head,
    /** nod：頭を下げる（1 で、足もとの箱に鼻を入れる）・look：向き・tip：かしげる・wag：しっぽの勢い・held：くわえている物 */
    pose({ nod = 0, look = 0, tip = 0, wag = 0.4, held = -1 }: { nod?: number; look?: number; tip?: number; wag?: number; held?: number }, time: number) {
      neck.rotation.set(-1.15 * nod, 0, 0); neck.position.set(0, 0.585 - 0.10 * nod, -0.070 - 0.06 * nod); head.rotation.set(-0.42 * nod + 0.012 * Math.sin(time * 2.6), -look, -tip, 'YXZ'); tail.rotation.set(0.25 + 0.10 * wag, Math.sin(time * (5 + wag * 9)) * (0.10 + 0.55 * wag), 0); body.scale.set(1 + 0.008 * Math.sin(time * 2.6), 1, 1 + 0.012 * Math.sin(time * 2.6)); finds.forEach((one, i) => (one.visible = i === held)); tongue.visible = held < 0; tongue.position.y = 0.004 * Math.sin(time * 5.2);
    },
    finds: finds.length, drop() { all.traverse(one => { if ('geometry' in one) (one.geometry as BufferGeometry).dispose(); }); [...looks, kit].forEach(one => (one as Material).dispose()); },
  };
}
export type Hound = Awaited<ReturnType<typeof hound>>;
