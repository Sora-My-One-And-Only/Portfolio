import { BoxGeometry, type BufferGeometry, CapsuleGeometry, CylinderGeometry, Group, InstancedMesh, LatheGeometry, type Material, Mesh, type Object3D, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import { clays, doll, face, shadowed, type Stance } from '../doll';
import { furs, groom } from '../furs';
import { limb } from '../limb';
import { band, bit, fuse, lathe, slab, sole, strap, taper } from '../parts';
import { peltOn } from '../pelt';
import { stuff } from '../stuff';
import { KIND, SEAM } from '../weave';
import type { Dresses } from './dress';
import { printed } from './print';

const [FUR, BLUE, GOLD, HIDE, BRASS, IRON, INKY, CREAM, RED, MINT] = ['#efe6d4', '#27507c', '#dd9f2a', '#5b3420', '#c79a4a', '#8d949a', '#131212', '#efe4c8', '#b8402a', '#4fa793'];
const [THIGH, SHIN, UPPER, FORE] = [0.33, 0.33, 0.235, 0.225], LEATHER = KIND.leather, STEEL = 0.9 + KIND.steel;
/** 胴の、作業着の色分け：前合わせの芥子色の帯・縫い目・胸のポケット。広告の絵にも、同じ式を使う */
const SUIT = `float x = abs(vSpot.x), y = vSpot.y; bool front = vSpot.z < 0.0; vec3 cloth = vec3(0.027, 0.108, 0.235), gold = vec3(0.70, 0.33, 0.035); vec3 suit = front && x < 0.024 ? gold : cloth; if (front && vSpot.x > 0.052 && vSpot.x < 0.118 && y > 0.20 && y < 0.272) suit = mix(cloth, vec3(0.05, 0.16, 0.31), 0.5);`;

/** みんなで使い回す、粘土の形と、材料 */
export async function makings(rest: () => Promise<void>, make: Dresses, small: boolean) {
  const { skull, trunk } = await clays(rest), wear = make.wear, thread = 'vec3(0.62, 0.40, 0.14)', fur = furs(wear, small, '#fff0d8', { tint: 'diffuseColor.rgb *= vec3(1.0, 0.955, 0.875);' });
  return { skull, trunk, wear, ...fur,
    suit: stuff({ wear, crumple: '0.75', fine: '1.5', head: SEAM, paint: `${SUIT} kind = 2; gloss = 0.14; diffuseColor.rgb = suit * (0.80 + 0.42 * n3(vSpot * 7.0)); if (front) { sew(diffuseColor.rgb, gloss, max(seam(x - 0.034, y), max(seam(max(abs(vSpot.x - 0.085) - 0.026, abs(y - 0.236) - 0.030), vSpot.x + y), seam(y - 0.318 - 0.35 * x, x))), ${thread}); } else sew(diffuseColor.rgb, gloss, max(seam(vSpot.x, y), seam(y - 0.30, x)), ${thread});` }),
    kit: stuff({ wear, crumple: '0.55', fine: '1.35', head: SEAM }), ink: printed(), inkSuit: printed({ paint: `${SUIT} tint = suit * 1.15; gloss = 0.1;` }), inkFace: printed({ paint: 'tint = vec3(0.93, 0.85, 0.68); gloss = 0.1; vec2 c = vec2(abs(vSpot.x) - 0.150, vSpot.y + 0.062); if (vSpot.z < -0.05 && length(c) < 0.036) tint = vec3(0.86, 0.36, 0.24);' }), inkEar: printed({ sheet: true, paint: 'tint = abs(vStuff.x - 0.5) < 0.27 && vStuff.y > 0.10 && vStuff.y < 0.86 && !gl_FrontFacing ? vec3(0.84, 0.44, 0.32) : vec3(0.93, 0.85, 0.68);' }),
  };
}
export type Makings = Awaited<ReturnType<typeof makings>>;
type Pair = [ReturnType<typeof limb>, ReturnType<typeof limb>];
const pipe = (rows: [number, number][], tint: string, gloss = 0.12, kind = 0) => bit(new LatheGeometry(rows.map(([x, y]) => new Vector2(x, y)).reverse(), 22), tint, {}, gloss, kind), hoop = (r: number, h: number, y: number, tint: string, gloss = 0.3, kind = 0) => bit(new CylinderGeometry(r, r * 0.97, h, 20), tint, { at: [0, y, 0] }, gloss, kind);

/**
 * 兔。青い作業着に、芥子色の首巻き、手首に小さなテレビ。前は -z、足もとが原点、背は 1.6 m（耳は別）。
 * ad は、広告の中の姿：同じ形・同じ姿勢で、毛の代わりに平らな色、帽子と蝶ねくたいを着けている。now は、ほんとうの姿：毛が生え、背負い袋と、古い輪で作った肩当てを着けている
 */
export function hero(make: Makings) {
  const { skull, trunk, fur, hair, paw, down, ear, suit, kit } = make, body = new Group(), head = new Group(), put = (home: Group, look: Material, ...parts: BufferGeometry[]) => { const one = shadowed(fuse(parts), look); home.add(one); return one; };
  body.add(shadowed(trunk, suit));
  // 立った襟と、腰の革帯・道具入れ
  put(body, kit, bit(lathe([[0.094, 0.0], [0.116, 0.012], [0.128, 0.044], [0.120, 0.048], [0.104, 0.020]], 30, 0.36, Math.PI * 2 - 0.72).rotateY(Math.PI), BLUE, { at: [0, 0.392, 0.008], size: [1.06, 1, 0.98] }, 0.12, KIND.canvas), bit(new TorusGeometry(0.152, 0.018, 8, 40).rotateX(Math.PI / 2), HIDE, { at: [0, 0.030, 0.004], size: [1.03, 1.6, 0.93] }, 0.42, LEATHER), bit(new BoxGeometry(0.058, 0.050, 0.014), BRASS, { at: [0, 0.030, -0.148] }, 0.72, STEEL), bit(new BoxGeometry(0.034, 0.028, 0.016), HIDE, { at: [0, 0.030, -0.149] }, 0.4),
    bit(slab(0.070, 0.082, 0.042, 0.014), HIDE, { at: [-0.112, 0.000, -0.118], turn: [0.08, 0.66, 0] }, 0.4, LEATHER), bit(slab(0.076, 0.026, 0.048, 0.010), '#432415', { at: [-0.114, 0.030, -0.120], turn: [0.08, 0.66, 0] }, 0.45, LEATHER), bit(new SphereGeometry(0.007, 8, 6), BRASS, { at: [-0.129, 0.018, -0.137] }, 0.8, STEEL));
  // 顔
  const mug = shadowed(skull, fur); head.add(mug); peltOn(mug, hair); put(head, kit, ...face('#4a2018'));
  const sleeve = pipe([[0.001, 0.076], [0.036, 0.070], [0.061, 0.050], [0.080, 0.018], [0.086, -0.018], [0.083, -0.07], [0.080, -0.16], [0.082, -UPPER - 0.02]], BLUE, 0.12, KIND.canvas), sleeve2 = sleeve.clone();
  const fore = (s: number) => fuse([hoop(0.088, 0.052, -0.030, '#1f4068', 0.12, KIND.canvas), hoop(0.091, 0.010, -0.052, GOLD, 0.12, KIND.canvas), pipe([[0.060, 0.02], [0.056, -0.06], [0.050, -0.15], [0.046, -FORE - 0.01]], FUR, 0.12, KIND.fur), ...(s < 0 ? [bit(slab(0.104, 0.090, 0.072, 0.018), MINT, { at: [-0.012, -0.142, -0.040], turn: [0, 0.28, 0] }, 0.74), bit(slab(0.070, 0.054, 0.012, 0.010), '#0d1f17', { at: [-0.023, -0.138, -0.079], turn: [0, 0.28, 0] }, 0.9), bit(new CylinderGeometry(0.008, 0.008, 0.012, 12).rotateX(Math.PI / 2), CREAM, { at: [0.024, -0.170, -0.066], turn: [0, 0.28, 0] }, 0.5), hoop(0.055, 0.026, -0.118, HIDE, 0.4, LEATHER), hoop(0.053, 0.022, -0.176, HIDE, 0.4, LEATHER)] : [])]);
  const hand = (s: number) => fuse([bit(new SphereGeometry(0.056, 18, 14), FUR, { at: [0, -0.022, -0.002], size: [0.98, 1.06, 0.92] }, 0.12, KIND.fur), bit(new SphereGeometry(0.047, 16, 12), FUR, { at: [0, -0.066, -0.008], size: [1.02, 0.86, 0.92] }, 0.12, KIND.fur), bit(new CapsuleGeometry(0.021, 0.030, 6, 12), FUR, { at: [s * -0.046, -0.040, -0.022], turn: [0.2, 0, s * -0.55] }, 0.12, KIND.fur)]);
  const arms = [-1, 1].map(s => limb(UPPER, FORE, s < 0 ? sleeve : sleeve2, fore(s), hand(s), kit as never)) as Pair;
  const leg = (s: number) => limb(THIGH, SHIN, pipe([[0.100, 0.05], [0.112, -0.04], [0.106, -0.15], [0.092, -THIGH - 0.02]], BLUE, 0.12, KIND.canvas), fuse([bit(new SphereGeometry(0.093, 18, 14), BLUE, {}, 0.12, KIND.canvas), ...(s > 0 ? [bit(slab(0.092, 0.090, 0.014, 0.006), '#8f3a28', { at: [0.004, 0.004, -0.088], turn: [0.06, 0, 0.16] }, 0.12, KIND.wool)] : []), pipe([[0.092, 0.02], [0.088, -0.08], [0.082, -0.17], [0.090, -0.196], [0.080, -0.200]], BLUE, 0.12, KIND.canvas), pipe([[0.080, -0.185], [0.083, -0.200], [0.074, -0.27], [0.074, -0.345]], HIDE, 0.46, LEATHER), hoop(0.0845, 0.016, -0.206, '#3c2114', 0.4, LEATHER)]),
    fuse([bit(new CapsuleGeometry(0.063, 0.112, 6, 16).rotateX(Math.PI / 2), HIDE, { at: [0, -0.004, -0.050], size: [1, 0.88, 1] }, 0.46, LEATHER), bit(new SphereGeometry(0.066, 16, 12), '#4a2917', { at: [0, -0.006, -0.112], size: [1.02, 0.82, 0.86] }, 0.52, LEATHER), ...[0, 1, 2].map(i => bit(new CapsuleGeometry(0.0055, 0.052, 4, 8).rotateZ(Math.PI / 2), CREAM, { at: [0, 0.050 - i * 0.010, -0.030 - i * 0.026] }, 0.2)), bit(sole(0.268, 0.134, 0.026), INKY, { at: [0, -0.040, -0.050] }, 0.2)]), kit as never);
  const legs = [leg(-1), leg(1)] as Pair; arms.forEach(one => groom(one.root, paw));
  const base = doll({ body, head, arms, legs, ear, down, fur: [0.86, 0.79, 0.65] });
  // 首巻き：広告の中でも、ほんとうの姿でも、同じ芥子色
  put(body, kit, bit(new TorusGeometry(0.098, 0.030, 10, 34).rotateX(Math.PI / 2 - 0.16), GOLD, { at: [0, 0.428, -0.012], size: [1.10, 0.92, 1.06] }, 0.12, KIND.wool), bit(new SphereGeometry(0.030, 14, 10), GOLD, { at: [0.022, 0.392, -0.130], size: [1.1, 0.9, 0.9] }, 0.12, KIND.wool), bit(taper([[0.024, 0.392, -0.134], [0.052, 0.340, -0.176], [0.066, 0.272, -0.170]], t => 0.014 + 0.026 * t * (t > 0.92 ? (1 - t) * 12 : 1), 14, 10, 0.34), GOLD, {}, 0.12, KIND.wool), bit(taper([[0.018, 0.390, -0.134], [0.004, 0.345, -0.172], [-0.018, 0.296, -0.166]], t => 0.013 + 0.022 * t * (t > 0.92 ? (1 - t) * 12 : 1), 14, 10, 0.34), GOLD, {}, 0.12, KIND.wool));
  /** ほんとうの姿だけ：背負い袋と毛布・古いタイヤの肩当て・ゴーグル */
  const gear = put(body, kit, bit(slab(0.30, 0.34, 0.15, 0.050), '#6f6547', { at: [0, 0.20, 0.215] }, 0.12, KIND.canvas), bit(slab(0.22, 0.13, 0.06, 0.024), '#5d5339', { at: [0, 0.13, 0.300] }, 0.12, KIND.canvas), bit(slab(0.31, 0.10, 0.17, 0.040), '#574d34', { at: [0, 0.350, 0.212] }, 0.12, KIND.canvas), bit(new CylinderGeometry(0.070, 0.070, 0.42, 22).rotateZ(Math.PI / 2), RED, { at: [0, 0.448, 0.205] }, 0.12, KIND.wool), ...[-0.13, 0.13].flatMap(x => [bit(band(0.071, 0.024).rotateZ(Math.PI / 2), HIDE, { at: [x, 0.448, 0.205] }, 0.4, LEATHER)]), ...[-0.212, 0.212].map(x => bit(new TorusGeometry(0.034, 0.011, 8, 22).rotateY(Math.PI / 2), '#8f2f20', { at: [x, 0.448, 0.205] }, 0.1, KIND.wool)),
    bit(lathe([[0.034, -0.05], [0.040, -0.048], [0.042, 0.04], [0.045, 0.046], [0.038, 0.046], [0.036, -0.02], [0.0, -0.03]].map(([r, y]) => [r, y] as [number, number]), 20), IRON, { at: [0.182, 0.12, 0.262], turn: [0.2, 0, 0.1] }, 0.6, STEEL), ...[-1, 1].map(s => bit(strap([[s * 0.092, 0.075, -0.150], [s * 0.112, 0.20, -0.166], [s * 0.128, 0.34, -0.128], [s * 0.132, 0.424, 0.0], [s * 0.118, 0.37, 0.135]], 0.040, 0.012, (at, to) => to.set(at.x * 0.6, at.y - 0.24, at.z).normalize()), HIDE, {}, 0.42, LEATHER)),
    ...Array.from({ length: 9 }, (_, i) => { const a = -1.15 + i * 0.29; return bit(slab(0.050, 0.030, 0.118, 0.008), '#1d1b1a', { at: [0.166 + Math.sin(a) * 0.108, 0.335 + Math.cos(a) * 0.108, 0], turn: [0, 0, -a] }, 0.18, LEATHER); }), bit(new CylinderGeometry(0.100, 0.106, 0.116, 26, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(-0.0), '#232120', { at: [0.166, 0.335, 0], turn: [0, 0, -Math.PI / 2 + 1.5] }, 0.2, LEATHER));
  const goggles = put(head, kit, bit(new TorusGeometry(0.209, 0.011, 6, 44).rotateX(Math.PI / 2 - 0.30), HIDE, { at: [0, 0.110, 0.026], size: [1.0, 1.9, 1.0] }, 0.42, LEATHER), ...[-1, 1].flatMap(s => [bit(lathe([[0.050, 0], [0.056, 0.006], [0.054, 0.026], [0.046, 0.028], [0.044, 0.012], [0, 0.010]], 24).rotateX(-Math.PI / 2 + 0.55), BRASS, { at: [s * 0.064, 0.176, -0.196] }, 0.72, STEEL), bit(new SphereGeometry(0.044, 18, 10).scale(1, 1, 0.3), '#2f3b36', { at: [s * 0.064, 0.186, -0.209], turn: [0.55, 0, 0] }, 0.93)]), bit(new CapsuleGeometry(0.010, 0.03, 4, 8).rotateZ(Math.PI / 2), BRASS, { at: [0, 0.182, -0.216] }, 0.7, STEEL));
  /** 広告の中でだけ着ける、給油所の店員の帽子と、蝶ねくたい */
  let smart: [BufferGeometry, BufferGeometry] | null = null;
  const dressed = () => (smart ??= [fuse([bit(lathe([[0.150, 0], [0.156, 0.012], [0.168, 0.075], [0.150, 0.096], [0.0, 0.104]], 34), CREAM, { at: [0, 0.196, -0.010], turn: [0.10, 0, 0], size: [1.0, 1, 1.06] }), bit(band(0.1575, 0.026), RED, { at: [0, 0.212, -0.012], turn: [0.10, 0, 0], size: [1.0, 1, 1.06] }), bit(lathe([[0.0, 0], [0.150, -0.004], [0.156, 0.004], [0.0, 0.012]], 30, 0, Math.PI).rotateY(Math.PI / 2), INKY, { at: [0, 0.196, -0.115], turn: [0.26, 0, 0], size: [0.92, 1, 0.92] }, 0.8)]),
    fuse([...[-1, 1].map(s => bit(new SphereGeometry(0.05, 16, 10), RED, { at: [s * 0.056, 0.372, -0.172], size: [1.05, 0.72, 0.4], turn: [0, s * -0.3, 0] })), bit(new SphereGeometry(0.022, 12, 8), RED, { at: [0, 0.372, -0.182] })])]);
  return {
    ...base, now: base.all, gear, goggles,
    /** いまの姿勢のまま、広告の絵にした写し。刷るたびに作り、刷ったら外す（形は、元のものを使い回す） */
    ad() {
      const twin = base.all.clone(true), from: Object3D[] = [], to: Object3D[] = [], shed: Object3D[] = []; base.all.traverse(one => from.push(one)); twin.traverse(one => to.push(one));
      from.forEach((one, i) => { const copy = to[i]; if (one === gear || one === goggles || one instanceof InstancedMesh) shed.push(copy); else if (one instanceof Mesh && copy instanceof Mesh) copy.material = one.material === suit ? make.inkSuit : one.material === fur ? make.inkFace : one.material === ear ? make.inkEar : make.ink; }); shed.forEach(one => one.removeFromParent());
      const [hat, tie] = dressed(); to[from.indexOf(head)].add(new Mesh(hat, make.ink)); to[from.indexOf(body)].add(new Mesh(tie, make.ink)); return twin;
    },
    pose(p: Stance, time: number) { base.pose(p, time); },
    drop() { smart?.forEach(one => one.dispose()); base.drop([skull, trunk]); },
  };
}
export type Hero = ReturnType<typeof hero>;
