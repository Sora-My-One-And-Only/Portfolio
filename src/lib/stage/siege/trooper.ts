import { DoubleSide, Group, Mesh, Quaternion, Vector3, type Vector3Tuple } from 'three';
import { clay } from '../clay';
import { limb } from '../limb';
import { clamp, mix, ramp } from '../maths';
import { fuse, lump, solid } from '../parts';
import { strip } from '../strip';
import { KIND, SEAM, weaves } from '../weave';
import { type Den, stuff } from './look';
import { armOf, kitOf, legOf, maskOf } from './outfit';

const [ROWS, COLS] = [30, 7], [THIGH, SHIN, UPPER, FORE] = [0.185, 0.185, 0.155, 0.150];

/** 姿勢。手と足は、行き先（足もとを原点にした場所）を決めると、ひじとひざが、ひとりでに曲がる */
export interface Stance {
  /** 腰の場所と、体の傾き（前・右・ねじり） */ hip: Vector3Tuple; lean: number; roll: number; twist: number;
  /** 左（x が負）・右 */ hands: [Vector3Tuple, Vector3Tuple]; feet: [Vector3Tuple, Vector3Tuple]; /** つま先の上がり方 */ toes: [number, number];
  /** 首：右を向く・うつむく・かしげる */ look: number; nod: number; tip: number;
  /** 耳：立ち方（1 で、まっすぐ立つ）。右の耳は、いつも途中で折れている */ perk: number; /** 重さのかかる向き（逆さづりなら -1） */ down: number; /** 耳が、外へ振られる強さ（回っているとき） */ fling: number;
}
export const standing = (): Stance => ({ hip: [0, 0.40, 0], lean: 0, roll: 0, twist: 0, hands: [[-0.21, 0.36, -0.03], [0.21, 0.36, -0.03]], feet: [[-0.105, 0.045, 0.01], [0.105, 0.045, -0.01]], toes: [0, 0], look: 0, nod: 0, tip: 0, perk: 1, down: 1, fling: 0 });

/** みんなで使い回す、粘土の形と、生地 */
export async function makings(rest: () => Promise<void>) {
  const W = '#ffffff', skull = lump(await clay([{ a: [0, 0, 0], r: 0.25, size: [1.04, 0.96, 0.98], color: W }, { a: [0, -0.085, -0.135], r: 0.145, size: [1.12, 0.86, 1], color: W, k: 0.10 }, { a: [0.105, 0.20, 0.01], b: [0.125, 0.265, 0.01], r: 0.052, twin: true, color: W, k: 0.07 }], 0.022, rest), 0.42, KIND.leather);
  const trunk = lump(await clay([{ a: [0, 0.02, 0.005], r: 0.145, size: [1.05, 0.9, 0.92], color: W }, { a: [0, 0.12, 0], b: [0, 0.22, 0], r: 0.150, r2: 0.132, color: W, k: 0.10 }, { a: [0.10, 0.235, 0], r: 0.062, twin: true, color: W, k: 0.08 }, { a: [0, 0.0, 0.150], r: 0.058, color: W, k: 0.04 }], 0.022, rest), 0.12, KIND.canvas);
  // 生地：革（面・手袋・長靴）・帆布（制服・胴着・帯）・編み物（ぬいぐるみ）・鋼
  return { skull, trunk, wear: await weaves(['leather', 'canvas', 'knit', 'steel']) };
}
export type Makings = Awaited<ReturnType<typeof makings>>;

type Three = [ReturnType<typeof fuse>, ReturnType<typeof fuse>, ReturnType<typeof fuse>];
/** うさぎの隊員。前は -z、足もとが原点、背は 1.1 m（耳は別）。防毒の面に、黄色いばってんのレンズ、白い蝶ねくたい */
export function trooper(room: Den, { skull, trunk, wear }: Makings) {
  const all = new Group(), body = new Group(), head = new Group(), gear = stuff(room, { dirt: 0.10, wear, crumple: '0.30 + 0.55 * smoothstep(0.10, 0.0, abs(vSpot.y))', shiny: 1, fine: 1.7 }), mask = maskOf();
  // 面は、頭の形に沿って、はぎ合わせた革。真ん中と両脇に、縫い目
  const hide = stuff(room, { dirt: 0.08, wear, shiny: 0.8, fine: 1.5, lib: SEAM, paint: 'base *= vec3(0.0130, 0.0235, 0.0375); much = 0.5; float back = smoothstep(-0.17, -0.12, vSpot.z); vec2 k = max(seam(vSpot.x, atan(vSpot.y, vSpot.z) * 0.25), seam(abs(vSpot.x) * 0.52 - (vSpot.y - 0.01) * 0.854, vSpot.z)) * back; sew(base, gloss, k, vec3(0.075, 0.100, 0.125));' }), cloth = stuff(room, { dirt: 0.10, wear, fine: 1.7, crumple: '0.6', paint: 'base *= vec3(0.0290, 0.0590, 0.0990); gloss = 0.10;' }), bright = stuff(room, { dirt: 0.04, glow: 'c += base * 0.62;' });
  body.add(solid(trunk, cloth), solid(fuse(kitOf(trunk)), gear)); head.add(solid(skull, hide), solid(fuse(mask.parts), gear), solid(fuse(mask.lens), bright));
  const arms = [-1, 1].map(s => limb(UPPER, FORE, ...(armOf(s, UPPER, FORE).map(one => fuse([...one])) as Three), gear)), legs = [-1, 1].map(s => limb(THIGH, SHIN, ...(legOf(s, THIGH, SHIN).map(one => fuse([...one])) as Three), gear));
  const ear = stuff(room, { side: DoubleSide, dirt: 0.08, wear, shiny: 0.5, sheet: ['vec3(vUv.x * 0.24, vUv.y * 0.95, 0.0)', KIND.leather], crumple: '0.35', paint: 'float v = abs(vUv.x - 0.5) * 2.0, e = fwidth(v) + 0.004; base = gl_FrontFacing ? vec3(0.0116, 0.0232, 0.0395) : mix(vec3(0.080, 0.118, 0.158), vec3(0.0116, 0.0232, 0.0395), smoothstep(0.62 - e, 0.62 + e, v)); gloss = 0.30; metal = 0.0;' }), ears = [strip(ROWS, COLS), strip(ROWS, COLS)];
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
          way.set(s * (0.30 + 0.25 * t) + wave * t, 1, 0.10 + 0.18 * t); const fold = bent * ramp(0.28, 0.56, t), over = Math.sin(fold * Math.PI), limp = (1 - p.perk) * ramp(0.08, 0.5, t); out.set(s * (0.62 - 0.30 * t), -1.05 * p.down + (p.down < 0 ? 0.3 : 0), 0.05); if (p.down < 0) out.set(s * 0.10 + wave, 1.2, 0.10); way.lerp(out, clamp(Math.max(fold, limp))); way.x += s * p.fling * 1.5 * t; way.z -= 0.75 * over * +(p.down > 0);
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
