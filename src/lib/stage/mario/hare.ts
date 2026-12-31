import { type BufferGeometry, CapsuleGeometry, CylinderGeometry, Group, type Material, SphereGeometry, TorusGeometry, type Vector3Tuple } from 'three';
import { clays, doll, face, shadowed } from '../doll';
import { groom } from '../furs';
import { limb } from '../limb';
import { fuse, lathe, slab, sole, strap } from '../parts';
import { peltOn } from '../pelt';
import { KIND } from '../weave';
import { piece } from './kit';
import type { Dressed } from './looks';

const [FUR, TEAL, DARK, SAND, SUN, GOLD, HIDE, WHITE] = ['#f3ece0', '#0c5f72', '#083f4d', '#c9ab7a', '#e39a14', '#b5792a', '#54290f', '#efe6d4'], [THIGH, SHIN, UPPER, FORE] = [0.33, 0.33, 0.235, 0.225], { canvas: CLOTH, wool: WOOL, fur: DOWN, leather: LEATHER, steel: STEEL } = KIND;
/** 胴の、上着とシャツと、ズボンの色分け */
export const SUIT = 'float x = abs(vSpot.x), y = vSpot.y; bool front = vSpot.z < 0.0; vec3 coat_ = vec3(0.0037, 0.1144, 0.1683), pants = vec3(0.584, 0.407, 0.195), shirt = vec3(0.86, 0.79, 0.66); float v = 0.030 + max(0.0, y - 0.20) * 0.46; bool low = y < 0.045; diffuseColor.rgb = low ? pants : front && x < v ? shirt : coat_; kind = low || (front && x < v) ? 2 : 3; gloss = 0.12; if (!low && front) { float lapel = smoothstep(0.006, 0.0, abs(x - v - 0.046 * smoothstep(0.17, 0.27, y))); diffuseColor.rgb *= 1.0 - 0.55 * lapel * step(0.17, y); }';
export const bones = clays;
type Pair = [ReturnType<typeof limb>, ReturnType<typeof limb>];
const pipe = (rows: [number, number][], tint: string, gloss = 0.12, kind = 0) => piece(lathe([...rows].reverse(), 24), tint, {}, gloss, kind), hoop = (r: number, h: number, y: number, tint: string, gloss = 0.3, kind = 0) => piece(new CylinderGeometry(r, r * 0.97, h, 24), tint, { at: [0, y, 0] }, gloss, kind);
/** 帽子の持ち主：青緑の上着に、からし色の蝶ねくたい、首から写真機を下げた、白いうさぎ。前は -z、足もとが原点、背は 1.6 */
export function hare(looks: Dressed, clay: Awaited<ReturnType<typeof clays>>) {
  const { fur, hair, paw, down, ear, suit, kit } = looks, body = new Group(), head = new Group(), put = (home: Group, look: Material, ...parts: BufferGeometry[]) => { const one = shadowed(fuse(parts), look); home.add(one); return one; };
  body.add(shadowed(clay.trunk, suit));
  put(body, kit, piece(lathe([[0.094, 0.0], [0.118, 0.010], [0.130, 0.040], [0.121, 0.045], [0.104, 0.020]], 32, 0.42, Math.PI * 2 - 0.84).rotateY(Math.PI), DARK, { at: [0, 0.390, 0.008], size: [1.06, 1, 0.98] }, 0.12, WOOL), piece(new TorusGeometry(0.151, 0.017, 8, 44).rotateX(Math.PI / 2), HIDE, { at: [0, 0.036, 0.003], size: [1.03, 1.5, 0.94] }, 0.42, LEATHER), piece(slab(0.052, 0.044, 0.012, 0.005), GOLD, { at: [0, 0.036, -0.148] }, 0.65, STEEL),
    ...[0.165, 0.108].flatMap(y => [-1, 1].map(s => piece(lathe([[0, 0], [0.013, 0], [0.013, 0.006], [0.008, 0.009], [0, 0.009]], 14), GOLD, { at: [s * 0.066, y, -0.150], turn: [-Math.PI / 2, 0, 0] }, 0.65, STEEL))));
  // 蝶ねくたい
  put(body, kit, ...[-1, 1].map(s => piece(new SphereGeometry(0.052, 18, 12), SUN, { at: [s * 0.058, 0.372, -0.170], size: [1.10, 0.80, 0.42], turn: [0, s * -0.32, s * 0.10] }, 0.14, CLOTH)), piece(new SphereGeometry(0.021, 14, 10), SUN, { at: [0, 0.372, -0.182] }, 0.14, CLOTH));
  // 首から下げた、小さな写真機
  const box = [0, 0.205, -0.196] as Vector3Tuple, camera = put(body, kit, piece(slab(0.150, 0.092, 0.058, 0.014), HIDE, { at: box }, 0.4, LEATHER), piece(slab(0.150, 0.024, 0.060, 0.008), '#aeb4b8', { at: [box[0], box[1] + 0.052, box[2]] }, 0.7, STEEL), piece(lathe([[0, 0], [0.036, 0], [0.036, 0.020], [0.031, 0.034], [0.026, 0.034], [0.024, 0.022], [0, 0.020]], 28), '#aeb4b8', { at: [box[0], box[1] - 0.004, box[2] - 0.028], turn: [-Math.PI / 2, 0, 0] }, 0.72, STEEL), piece(new SphereGeometry(0.022, 18, 10), '#0b1a22', { at: [box[0], box[1] - 0.004, box[2] - 0.050], size: [1, 1, 0.35] }, 0.95), piece(slab(0.030, 0.020, 0.012, 0.004), '#d8e6ee', { at: [box[0] + 0.046, box[1] + 0.052, box[2] - 0.028] }, 0.9), ...[-1, 1].map(s => piece(strap([[s * 0.072, 0.245, -0.190], [s * 0.100, 0.320, -0.158], [s * 0.112, 0.395, -0.070], [s * 0.098, 0.420, 0.040], [s * 0.030, 0.422, 0.100]], 0.017, 0.006, (at, to) => to.set(at.x * 0.7, at.y - 0.26, at.z).normalize()), HIDE, {}, 0.4, LEATHER)));
  const mug = shadowed(clay.skull, fur); head.add(mug); peltOn(mug, hair); put(head, kit, ...face('#b0485c'));
  const sleeve = () => pipe([[0.001, 0.076], [0.036, 0.070], [0.061, 0.050], [0.080, 0.018], [0.086, -0.018], [0.083, -0.07], [0.078, -0.16], [0.078, -UPPER - 0.02]], TEAL, 0.12, WOOL);
  const fore = () => fuse([pipe([[0.078, 0.02], [0.076, -0.05], [0.073, -0.13], [0.074, -0.150], [0.066, -0.152]], TEAL, 0.12, WOOL), hoop(0.068, 0.020, -0.160, WHITE, 0.12, CLOTH), pipe([[0.052, -0.13], [0.049, -0.17], [0.046, -FORE - 0.01]], FUR, 0.12, DOWN)]);
  const hand = (s: number) => fuse([piece(new SphereGeometry(0.056, 18, 14), FUR, { at: [0, -0.022, -0.002], size: [0.98, 1.06, 0.92] }, 0.12, DOWN), piece(new SphereGeometry(0.047, 16, 12), FUR, { at: [0, -0.066, -0.008], size: [1.02, 0.86, 0.92] }, 0.12, DOWN), piece(new CapsuleGeometry(0.021, 0.030, 6, 12), FUR, { at: [s * -0.046, -0.040, -0.022], turn: [0.2, 0, s * -0.55] }, 0.12, DOWN)]);
  const arms = [-1, 1].map(s => limb(UPPER, FORE, sleeve(), fore(), hand(s), kit as never)) as Pair;
  const leg = () => limb(THIGH, SHIN, pipe([[0.100, 0.05], [0.112, -0.04], [0.106, -0.15], [0.092, -THIGH - 0.02]], SAND, 0.12, CLOTH), fuse([piece(new SphereGeometry(0.093, 18, 14), SAND, {}, 0.12, CLOTH), pipe([[0.092, 0.02], [0.088, -0.10], [0.086, -0.20], [0.090, -0.262], [0.092, -0.276], [0.080, -0.280]], SAND, 0.12, CLOTH), hoop(0.093, 0.026, -0.266, '#ad8f60', 0.12, CLOTH), pipe([[0.058, -0.25], [0.056, -0.335]], '#a3180f', 0.1, WOOL)]),
    fuse([piece(new CapsuleGeometry(0.063, 0.112, 6, 18).rotateX(Math.PI / 2), HIDE, { at: [0, -0.004, -0.050], size: [1, 0.88, 1] }, 0.55, LEATHER), piece(new SphereGeometry(0.066, 18, 12), '#3f1d0a', { at: [0, -0.006, -0.112], size: [1.02, 0.82, 0.86] }, 0.6, LEATHER), ...[0, 1, 2].map(i => piece(new CapsuleGeometry(0.0055, 0.050, 4, 8).rotateZ(Math.PI / 2), WHITE, { at: [0, 0.050 - i * 0.010, -0.030 - i * 0.026] }, 0.2)), piece(sole(0.268, 0.134, 0.026), '#1d120b', { at: [0, -0.040, -0.050] }, 0.2)]), kit as never);
  const legs = [leg(), leg()] as Pair; arms.forEach(one => groom(one.root, paw));
  const base = doll({ body, head, arms, legs, ear, down, fur: [0.88, 0.81, 0.71] });
  return { ...base, camera, /** 帽子の載る所（頭の座標。前は -z） */ seat: { at: [0, 0.165, 0.030] as Vector3Tuple, lean: 0.14 }, drop() { base.drop([clay.skull, clay.trunk]); } };
}
export type Hare = ReturnType<typeof hare>;
