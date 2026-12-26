import { BoxGeometry, CapsuleGeometry, ConeGeometry, CylinderGeometry, DoubleSide, Group, LatheGeometry, Mesh, Quaternion, SphereGeometry, TorusGeometry, Vector2, Vector3, type Vector3Tuple } from 'three';
import { clay } from '../clay';
import { limb } from '../limb';
import { clamp, mix, ramp } from '../maths';
import { bit, fuse, lump, solid } from '../parts';
import { strip } from '../strip';
import { type Den, stuff } from './look';

const [ROWS, COLS] = [18, 5], [SUIT, VEST, PAD, STRAP, STEEL, BONE, GOLD] = ['#2b4054', '#141d27', '#35434f', '#818a91', '#a9b1b7', '#e8edef', '#f6b31a'];
const [THIGH, SHIN, UPPER, FORE] = [0.185, 0.185, 0.155, 0.150];

/** 姿勢。手と足は、行き先（足もとを原点にした場所）を決めると、ひじとひざが、ひとりでに曲がる */
export interface Stance {
  /** 腰の場所と、体の傾き（前・右・ねじり） */ hip: Vector3Tuple; lean: number; roll: number; twist: number;
  /** 左（x が負）・右 */ hands: [Vector3Tuple, Vector3Tuple]; feet: [Vector3Tuple, Vector3Tuple]; /** つま先の上がり方 */ toes: [number, number];
  /** 首：右を向く・うつむく・かしげる */ look: number; nod: number; tip: number;
  /** 耳：立ち方（1 で、まっすぐ立つ）。右の耳は、いつも途中で折れている */ perk: number; /** 重さのかかる向き（逆さづりなら -1） */ down: number; /** 耳が、外へ振られる強さ（回っているとき） */ fling: number;
}
export const standing = (): Stance => ({ hip: [0, 0.40, 0], lean: 0, roll: 0, twist: 0, hands: [[-0.21, 0.36, -0.03], [0.21, 0.36, -0.03]], feet: [[-0.105, 0.045, 0.01], [0.105, 0.045, -0.01]], toes: [0, 0], look: 0, nod: 0, tip: 0, perk: 1, down: 1, fling: 0 });

/** みんなで使い回す、粘土の形 */
export async function makings(rest: () => Promise<void>) {
  const W = '#ffffff', skull = lump(await clay([{ a: [0, 0, 0], r: 0.25, size: [1.04, 0.96, 0.98], color: W }, { a: [0, -0.085, -0.135], r: 0.145, size: [1.12, 0.86, 1], color: W, k: 0.10 }, { a: [0.105, 0.20, 0.01], b: [0.125, 0.265, 0.01], r: 0.052, twin: true, color: W, k: 0.07 }], 0.022, rest), 0.42);
  const trunk = lump(await clay([{ a: [0, 0.02, 0.005], r: 0.145, size: [1.05, 0.9, 0.92], color: W }, { a: [0, 0.12, 0], b: [0, 0.22, 0], r: 0.150, r2: 0.132, color: W, k: 0.10 }, { a: [0.10, 0.235, 0], r: 0.062, twin: true, color: W, k: 0.08 }, { a: [0, 0.0, 0.150], r: 0.058, color: W, k: 0.04 }], 0.022, rest), 0.12);
  return { skull, trunk };
}
export type Makings = Awaited<ReturnType<typeof makings>>;

/** うさぎの隊員。前は -z、足もとが原点、背は 1.1 m（耳は別）。防毒の面に、黄色いばってんのレンズ、白い蝶ねくたい */
export function trooper(room: Den, { skull, trunk }: Makings) {
  const all = new Group(), body = new Group(), head = new Group(), gear = stuff(room, { dirt: 0.20 }), rubber = stuff(room, { dirt: 0.10, paint: 'base *= vec3(0.0116, 0.0232, 0.0395);' }), cloth = stuff(room, { dirt: 0.22, paint: 'base *= vec3(0.0242, 0.0513, 0.0887); gloss = 0.06;' }), bright = stuff(room, { dirt: 0.04, glow: 'c += base * 0.62;' });
  const vest = new LatheGeometry([[0.150, 0.02], [0.172, 0.05], [0.170, 0.15], [0.150, 0.235], [0.112, 0.262]].map(([x, y]) => new Vector2(x, y)), 26);
  body.add(solid(trunk, cloth), solid(fuse([
    bit(vest, VEST, { size: [1, 1, 0.92] }, 0.16), bit(new TorusGeometry(0.158, 0.018, 6, 28).rotateX(Math.PI / 2), PAD, { at: [0, 0.012, 0], size: [1, 1, 0.94] }, 0.3), bit(new BoxGeometry(0.062, 0.044, 0.018), STEEL, { at: [0, 0.012, -0.156] }, 0.6, 0.85),
    ...[-0.088, 0, 0.088].map(x => bit(new BoxGeometry(0.074, 0.092, 0.042), PAD, { at: [x, 0.094, -0.150 + Math.abs(x) * 0.18], turn: [-0.05, x * -2.4, 0] }, 0.2)), ...[-0.088, 0, 0.088].map(x => bit(new BoxGeometry(0.076, 0.024, 0.046), VEST, { at: [x, 0.130, -0.151 + Math.abs(x) * 0.18], turn: [-0.05, x * -2.4, 0] }, 0.2)),
    ...[-1, 1].map(s => bit(new BoxGeometry(0.036, 0.15, 0.012), STRAP, { at: [s * 0.088, 0.205, -0.118], turn: [-0.42, 0, s * 0.10] }, 0.2)), bit(new BoxGeometry(0.17, 0.17, 0.075), PAD, { at: [0, 0.14, 0.158] }, 0.2), bit(new CylinderGeometry(0.007, 0.004, 0.20, 5), VEST, { at: [0.07, 0.31, 0.17] }, 0.3), bit(new BoxGeometry(0.045, 0.030, 0.012), '#d9661f', { at: [-0.105, 0.19, -0.115], turn: [-0.3, 0.6, 0] }, 0.3),
  ]), gear), solid(fuse([...[-1, 1].map(s => bit(new ConeGeometry(0.062, 0.115, 4).rotateY(Math.PI / 4), BONE, { at: [s * 0.062, 0.268, -0.148], turn: [0, 0, s * Math.PI / 2], size: [1, 1, 0.42] }, 0.35)), bit(new BoxGeometry(0.036, 0.042, 0.034), '#b9c2c7', { at: [0, 0.268, -0.154] }, 0.35)]), gear));
  const goggle = (s: number) => { const turn: Vector3Tuple = [0, s * -0.42, 0], out = (r: number): Vector3Tuple => [s * (0.108 + 0.41 * r), 0.040, -0.214 - 0.91 * r]; return [bit(new CylinderGeometry(0.088, 0.096, 0.05, 26).rotateX(Math.PI / 2), VEST, { at: out(0), turn }, 0.3), bit(new TorusGeometry(0.081, 0.0135, 8, 30), STEEL, { at: out(0.030), turn }, 0.62, 0.8), bit(new CylinderGeometry(0.074, 0.074, 0.018, 26).rotateX(Math.PI / 2), '#0b1016', { at: out(0.022), turn }, 0.96)]; };
  const lens = (s: number) => [-1, 1].map(k => bit(new BoxGeometry(0.112, 0.021, 0.010), GOLD, { at: [s * (0.108 + 0.41 * 0.034), 0.040, -0.214 - 0.91 * 0.034], turn: [0, s * -0.42, k * 0.785] }, 0.3)), filter: [Vector3Tuple, Vector3Tuple] = [[0.150, -0.135, -0.205], [Math.PI / 2 + 0.42, 0, -0.62]];
  head.add(solid(skull, rubber), solid(fuse([
    ...goggle(-1), ...goggle(1), bit(new CylinderGeometry(0.066, 0.066, 0.10, 22), '#1b242d', { at: filter[0], turn: filter[1] }, 0.42), bit(new TorusGeometry(0.056, 0.012, 6, 24).rotateX(Math.PI / 2).translate(0, 0.050, 0), STEEL, { at: filter[0], turn: [filter[1][0] + Math.PI, 0, -filter[1][2]] }, 0.6, 0.8), bit(new CylinderGeometry(0.030, 0.030, 0.106, 12), '#0a0e12', { at: filter[0], turn: filter[1] }, 0.5),
    bit(new BoxGeometry(0.098, 0.076, 0.03), STRAP, { at: [0, -0.128, -0.268], turn: [0.22, 0, 0] }, 0.4, 0.4), ...[-1, 1].flatMap(s => [0.018, -0.018].map(y => bit(new BoxGeometry(0.036, 0.025, 0.012), BONE, { at: [s * 0.0215, -0.128 + y, -0.284 + y * 0.2], turn: [0.22, 0, 0] }, 0.45))), bit(new ConeGeometry(0.030, 0.036, 3).rotateX(Math.PI), STEEL, { at: [0, -0.060, -0.282], size: [1.2, 1, 0.6], turn: [0.1, Math.PI, 0] }, 0.5, 0.5),
    bit(new TorusGeometry(0.248, 0.017, 5, 26, Math.PI * 0.92), STRAP, { at: [0, 0.004, 0.004], turn: [0, Math.PI / 2, 0.10], size: [1, 1, 1] }, 0.25), bit(new TorusGeometry(0.262, 0.014, 5, 40).rotateX(Math.PI / 2), STRAP, { at: [0, 0.048, 0.006], size: [1, 1, 0.94] }, 0.25), ...[-1, 1].map(s => bit(new BoxGeometry(0.040, 0.026, 0.012), STEEL, { at: [s * 0.214, 0.050, -0.150], turn: [0, s * -0.96, 0] }, 0.6, 0.8)),
  ]), gear), solid(fuse([...lens(-1), ...lens(1)]), bright));
  const capsule = (r: number, long: number, tint: string, gloss = 0.08) => bit(new CapsuleGeometry(r, long, 6, 12), tint, { at: [0, -long / 2, 0] }, gloss), wrap = (r: number, high: number, y: number, tint: string, gloss = 0.2) => bit(new CylinderGeometry(r, r * 0.95, high, 14), tint, { at: [0, y, 0] }, gloss);
  const arms = [-1, 1].map(s => limb(UPPER, FORE, fuse([capsule(0.050, UPPER, SUIT), wrap(0.056, 0.05, -0.07, VEST)]), fuse([capsule(0.044, FORE, SUIT), bit(new SphereGeometry(0.052, 12, 9), PAD, { at: [0, -0.004, 0], size: [1, 1.1, 1] }, 0.3), wrap(0.053, 0.066, -0.105, VEST, 0.25)]), fuse([bit(new SphereGeometry(0.057, 14, 11), '#1a222b', { at: [0, -0.018, 0], size: [1, 1.12, 0.92] }, 0.22), bit(new SphereGeometry(0.024, 9, 7), '#1a222b', { at: [s * -0.036, -0.004, -0.034] }, 0.22), bit(new BoxGeometry(0.064, 0.026, 0.05), PAD, { at: [s * 0.026, -0.012, 0.004], turn: [0, 0, s * 0.5] }, 0.35)]), gear));
  const legs = [-1, 1].map(() => limb(THIGH, SHIN, fuse([capsule(0.064, THIGH, SUIT), bit(new BoxGeometry(0.05, 0.075, 0.03), PAD, { at: [0, -0.09, -0.058] }, 0.2)]), fuse([capsule(0.055, SHIN, SUIT), bit(new SphereGeometry(0.060, 14, 10), PAD, { at: [0, -0.004, -0.020], size: [1, 1.05, 0.85] }, 0.4), wrap(0.062, 0.085, -0.135, VEST, 0.25)]), fuse([bit(new CapsuleGeometry(0.056, 0.075, 6, 14).rotateX(Math.PI / 2), '#182029', { at: [0, -0.002, -0.035], size: [1, 0.82, 1] }, 0.3), bit(new BoxGeometry(0.108, 0.022, 0.19), '#0b0f13', { at: [0, -0.040, -0.036] }, 0.2)]), gear));
  const ear = stuff(room, { side: DoubleSide, dirt: 0.10, paint: 'float v = abs(vUv.x - 0.5) * 2.0, e = fwidth(v) + 0.004; base = gl_FrontFacing ? vec3(0.0116, 0.0232, 0.0395) : mix(vec3(0.080, 0.118, 0.158), vec3(0.0116, 0.0232, 0.0395), smoothstep(0.62 - e, 0.62 + e, v)); gloss = 0.30; metal = 0.0;' }), ears = [strip(ROWS, COLS), strip(ROWS, COLS)];
  for (const one of ears) { const m = solid(one.shape, ear); m.frustumCulled = false; head.add(m); }
  head.position.set(0, 0.455, -0.006); body.add(head); all.add(body, ...arms.map(one => one.root), ...legs.map(one => one.root));
  const [from, to, out, tmp, flat] = [new Vector3(), new Vector3(), new Vector3(), new Vector3(), new Quaternion()], X = new Vector3(1, 0, 0);
  return {
    all, body, head, arms,
    pose(p: Stance, time: number) {
      const breath = Math.sin(time * 1.7); body.position.set(...p.hip); body.rotation.set(-p.lean, -p.twist, -p.roll); body.scale.y = 1 + 0.010 * breath; head.rotation.set(-p.nod + 0.010 * breath, -p.look, -p.tip); body.updateMatrix();
      arms.forEach((one, i) => { const s = i ? 1 : -1; from.set(s * 0.158, 0.225, 0).applyMatrix4(body.matrix); one.reach(from, to.set(...p.hands[i]), tmp.set(s * 0.9, -0.55, 0.75)); });
      legs.forEach((one, i) => { const s = i ? 1 : -1; from.set(s * 0.080, -0.005, 0).applyMatrix4(body.matrix); one.reach(from, to.set(...p.feet[i]), tmp.set(s * 0.32, 0.2 * p.down, -1), flat.setFromAxisAngle(X, p.toes[i])); });
      ears.forEach((one, i) => {
        const s = i ? 1 : -1, wave = 0.05 * Math.sin(time * 2.1 + i * 1.7), bent = i ? 1 : 0;
        // 左は、まっすぐ立つ。右は、根もとから 4 割で折れて、垂れる（標志と同じ）
        one.bend([s * 0.112, 0.225, 0.012], 0.66, (t, way) => {
          way.set(s * (0.30 + 0.25 * t) + wave * t, 1, 0.10 + 0.18 * t); const fold = bent * ramp(0.30, 0.50, t), limp = (1 - p.perk) * ramp(0.08, 0.5, t); out.set(s * (0.62 - 0.30 * t), -1.05 * p.down + (p.down < 0 ? 0.3 : 0), 0.05); if (p.down < 0) out.set(s * 0.10 + wave, 1.2, 0.10); way.lerp(out, clamp(Math.max(fold, limp))); way.x += s * p.fling * 1.5 * t;
        }, (_, side) => { side.set(1, 0, 0.18 * s); }, t => (0.088 + 0.060 * Math.sin(Math.min(1, t * 1.12) * Math.PI * 0.66)) * (t > 0.86 ? Math.sqrt(Math.max(0, 1 - ((t - 0.86) / 0.142) ** 2)) : 1), t => 0.024 * (1 - t));
      });
    },
    drop() { all.traverse(one => { if (one instanceof Mesh && one.geometry !== skull && one.geometry !== trunk) one.geometry.dispose(); }); },
  };
}
export type Trooper = ReturnType<typeof trooper>;
/** 2 つの姿勢の、間 */
export function between(a: Stance, b: Stance, t: number): Stance {
  const n = (x: number, y: number) => mix(x, y, t), v = (x: Vector3Tuple, y: Vector3Tuple) => x.map((one, i) => n(one, y[i])) as Vector3Tuple;
  return { hip: v(a.hip, b.hip), lean: n(a.lean, b.lean), roll: n(a.roll, b.roll), twist: n(a.twist, b.twist), hands: [v(a.hands[0], b.hands[0]), v(a.hands[1], b.hands[1])], feet: [v(a.feet[0], b.feet[0]), v(a.feet[1], b.feet[1])], toes: [n(a.toes[0], b.toes[0]), n(a.toes[1], b.toes[1])], look: n(a.look, b.look), nod: n(a.nod, b.nod), tip: n(a.tip, b.tip), perk: n(a.perk, b.perk), down: t < 0.5 ? a.down : b.down, fling: n(a.fling, b.fling) };
}
