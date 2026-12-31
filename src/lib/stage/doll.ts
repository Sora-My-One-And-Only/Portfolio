import { type BufferGeometry, CapsuleGeometry, CylinderGeometry, Group, type Material, Mesh, type Object3D, Quaternion, SphereGeometry, TorusGeometry, Vector3, type Vector3Tuple } from 'three';
import { clay } from './clay';
import type { limb } from './limb';
import { clamp, mix, ramp } from './maths';
import { bit, lump } from './parts';
import { type Hair, peltOn } from './pelt';
import { strip } from './strip';
import { KIND } from './weave';

type Two = [Vector3Tuple, Vector3Tuple];

/** 姿勢。手と足は、行き先（足もとを原点にした場所。前は -z）を決めると、ひじとひざが、ひとりでに曲がる */
export interface Stance {
  hip: Vector3Tuple; /** 前へ・右へ傾く・右へねじる */ lean: number; roll: number; twist: number;
  /** 左（x が負）・右 */ hands: Two; feet: Two; /** 足の向き（外へ） */ toes: [number, number]; /** 足首の反り */ heel: [number, number]; /** ひじの張り方（下 -1 〜 外 1） */ elbow: [number, number]; /** ひざの出る向き */ knee: Two;
  look: number; nod: number; tip: number; /** 裾が流される向きと強さ・裾の広がり */ wind: Vector3Tuple; flare: number; /** 耳の垂れ方（0 で立ち、0.9 で垂れる。決まりは 0.74） */ droop?: number; /** 左右の耳で変える、垂れ方の差。折れ目は、少し前へ出して、幅がつぶれないようにする */ flop?: [number, number]; /** 耳の、外への開き方（1 が決まり。小さいほど、まっすぐ立つ） */ spread?: number;
}
export const STAND: Stance = { hip: [0, 0.70, 0], lean: 0.02, roll: 0, twist: 0, hands: [[-0.27, 0.62, -0.05], [0.27, 0.62, -0.05]], feet: [[-0.13, 0.06, 0], [0.13, 0.06, 0]], toes: [0.35, 0.35], heel: [0, 0], elbow: [0.3, 0.3], knee: [[0, 0.1, -1], [0, 0.1, -1]], look: 0, nod: 0, tip: 0, wind: [0.1, 0, 0.1], flare: 0.2 };
const v3 = (a: Vector3Tuple, b: Vector3Tuple, t: number) => a.map((one, i) => mix(one, b[i], t)) as Vector3Tuple, v2 = (a: [number, number], b: [number, number], t: number): [number, number] => [mix(a[0], b[0], t), mix(a[1], b[1], t)], two = (a: Two, b: Two, t: number): Two => [v3(a[0], b[0], t), v3(a[1], b[1], t)];
/** 2 つの姿勢の、間 */
export const between = (a: Stance, b: Stance, t: number): Stance => t <= 0 ? a : t >= 1 ? b : ({ hip: v3(a.hip, b.hip, t), lean: mix(a.lean, b.lean, t), roll: mix(a.roll, b.roll, t), twist: mix(a.twist, b.twist, t), hands: two(a.hands, b.hands, t), feet: two(a.feet, b.feet, t), toes: v2(a.toes, b.toes, t), heel: v2(a.heel, b.heel, t), elbow: v2(a.elbow, b.elbow, t), knee: two(a.knee, b.knee, t), look: mix(a.look, b.look, t), nod: mix(a.nod, b.nod, t), tip: mix(a.tip, b.tip, t), wind: v3(a.wind, b.wind, t), flare: mix(a.flare, b.flare, t), droop: mix(a.droop ?? 0.74, b.droop ?? 0.74, t) });

/** うさぎの頭。face の目と鼻は、この形に合わせてある */
export const skullOf = async (rest: () => Promise<void>) => { const W = '#ffffff'; return lump(await clay([{ a: [0, 0, 0], r: 0.232, size: [1.03, 0.98, 0.96], color: W }, { a: [0, -0.082, -0.118], r: 0.126, size: [1.24, 0.80, 1], color: W, k: 0.10 }, { a: [0.165, -0.075, -0.03], r: 0.085, twin: true, size: [1, 0.9, 1], color: W, k: 0.09 }, { a: [0.095, 0.19, 0.01], b: [0.115, 0.235, 0.01], r: 0.048, twin: true, color: W, k: 0.06 }], 0.018, rest), 0.22, KIND.fur); };
/** 頭と胴の、粘土の形。どの世界のうさぎも、これに、色と着るものを足す */
export async function clays(rest: () => Promise<void>) {
  const W = '#ffffff', skull = await skullOf(rest);
  const trunk = lump(await clay([{ a: [0, -0.01, 0.005], r: 0.150, size: [1.02, 0.92, 0.90], color: W }, { a: [0, 0.13, 0], b: [0, 0.29, 0], r: 0.138, r2: 0.156, size: [1.12, 1, 0.92], color: W, k: 0.10 }, { a: [0.148, 0.350, 0], r: 0.082, twin: true, color: W, k: 0.09 }], 0.018, rest), 0.45);
  return { skull, trunk };
}
/** 顔：ぼたんの目に、ばってんの縫い目と、鼻 */
export const face = (nose = '#3a1015') => [...[-1, 1].flatMap(s => {
  // 頬がふくらんでいるので、目は少し上を向かせて、下の縁が毛に埋もれないようにする
  const [up, out] = [0.27, 0.42], way = [s * Math.sin(out), Math.sin(up) * Math.cos(out), -Math.cos(up) * Math.cos(out)], turn: Vector3Tuple = [up, -s * out, 0], on = (far: number) => [s * 0.092 + way[0] * far, 0.018 + way[1] * far, -0.207 + way[2] * far] as Vector3Tuple;
  return [bit(new CylinderGeometry(0.052, 0.054, 0.020, 30).rotateX(Math.PI / 2), '#08090c', { at: on(0), turn }, 0.90), bit(new TorusGeometry(0.047, 0.0075, 8, 30), '#15181f', { at: on(0.0105), turn }, 0.88), ...[-1, 1].map(k => bit(new CapsuleGeometry(0.0062, 0.046, 3, 8), '#f1f4fa', { at: on(0.0138), turn: [up, -s * out, k * 0.785] }, 0.3))];
}), bit(new SphereGeometry(0.021, 14, 10), nose, { at: [0, -0.050, -0.246], size: [1.3, 0.85, 0.8] }, 0.6)];
export const shadowed = (shape: BufferGeometry, look: Material) => { const one = new Mesh(shape, look); one.castShadow = one.receiveShadow = true; return one; };

type Limb = ReturnType<typeof limb>;
interface Bones { body: Group; head: Group; arms: [Limb, Limb]; legs: [Limb, Limb]; /** 耳の材料と、毛の色と、耳に生やす毛 */ ear: Material; fur?: Vector3Tuple; down?: Hair; /** 耳の長さ */ long?: number; /** 肩・脚の付け根（右） */ shoulder?: Vector3Tuple; hip?: Vector3Tuple; /** 耳の曲げ方を、世界ごとに替えるとき（結んで垂らす耳など）。low は真下、wind は風の向き（どちらも、頭から見た向き） */ hang?(ear: ReturnType<typeof strip>, i: number, p: Stance, time: number, low: Vector3, wind: Vector3): void }
/** 骨組みを、姿勢のとおりに動かす。前は -z、足もとが原点、背は 1.6 m（耳は別） */
export function doll({ body, head, arms, legs, ear, down: soft, fur = [0.665, 0.708, 0.791], long = 0.60, shoulder = [0.178, 0.345, 0], hip = [0.086, -0.02, 0], hang }: Bones) {
  const all = new Group(), ears = [0, 1].map(() => { const one = strip(20, 7), m = shadowed(one.shape, ear); m.frustumCulled = false; head.add(m); if (soft) peltOn(m, soft); const c = one.shape.getAttribute('color'); for (let i = 0; i < c.count; i++) c.setXYZ(i, ...fur); return one; });
  arms.concat(legs).forEach(one => one.root.traverse(o => { if (o instanceof Mesh) { o.layers.set(0); o.castShadow = o.receiveShadow = true; } }));
  head.position.set(0, 0.668, -0.012); body.add(head); all.add(body, ...arms.map(one => one.root), ...legs.map(one => one.root));
  const [from, to, tmp, wind] = [new Vector3(), new Vector3(), new Vector3(), new Vector3()], flat = new Quaternion(), back = new Quaternion(), ankle = new Quaternion(), X = new Vector3(1, 0, 0), UP = new Vector3(0, 1, 0), down = new Vector3(), bend = new Vector3();
  return {
    all: all as Object3D, body, head, arms, legs,
    pose(p: Stance, time: number) {
      const breath = Math.sin(time * 1.4); body.position.set(...p.hip); body.rotation.set(-p.lean, -p.twist, -p.roll, 'YXZ'); body.scale.set(1 + 0.006 * breath, 1 + 0.003 * breath, 1 + 0.010 * breath); head.rotation.set(-p.nod + 0.010 * breath, -p.look, -p.tip, 'YXZ'); body.updateMatrix();
      arms.forEach((one, i) => { const s = i ? 1 : -1; from.set(s * shoulder[0], shoulder[1], shoulder[2]).applyMatrix4(body.matrix); one.reach(from, to.set(...p.hands[i]), tmp.set(s * (0.35 + 0.75 * Math.max(0, p.elbow[i])), -0.9 + 0.8 * p.elbow[i], 0.55)); });
      legs.forEach((one, i) => { const s = i ? 1 : -1; from.set(s * hip[0], hip[1], hip[2]).applyMatrix4(body.matrix); to.set(...p.feet[i]); one.reach(from, to, bend.set(...p.knee[i]).add(tmp.set(s * Math.sin(p.toes[i]) * 0.6, 0, 0)), flat.setFromAxisAngle(UP, -s * p.toes[i]).multiply(ankle.setFromAxisAngle(X, p.heel[i]))); });
      // 耳は、髪のように、うしろへ流れる。左の耳は、少し前へ垂れる
      back.copy(body.quaternion).multiply(head.quaternion).invert(); wind.set(...p.wind).applyQuaternion(back); down.set(0, -1, 0).applyQuaternion(back);
      ears.forEach((one, i) => { if (hang) return hang(one, i, p, time, down, wind); const s = i ? 1 : -1; one.bend([s * 0.104, 0.205, 0.006], long, (t, way) => { way.set(s * (0.46 + 0.4 * t) * (p.spread ?? 1), 1, 0.18 + 0.5 * t); const flop = p.flop?.[i] ?? 0, k = clamp(ramp(0.10, 0.95, t) * ((p.droop ?? 0.74) + flop), 0, 0.92); way.lerp(tmp.copy(down).add(to.set(s * 0.55, 0, 0.25)), k); way.z -= flop * 2.4 * k * (1 - k); way.addScaledVector(wind, t * 1.5); way.x += Math.sin(time * 1.9 + i * 1.9 - t * 2.6) * 0.09 * t; }, (_, side) => side.set(1, 0, 0.35 * s), t => (0.074 + 0.066 * Math.sin(Math.min(1, t * 1.12) * Math.PI * 0.62)) * Math.sqrt(Math.max(0, 1 - ramp(0.55, 1, t) ** 2 * 0.985)), t => 0.024 * (1 - 0.7 * t)); });
    },
    drop(keep: BufferGeometry[] = []) { all.traverse(one => { if (one instanceof Mesh && !keep.includes(one.geometry as BufferGeometry)) (one.geometry as BufferGeometry).dispose(); }); },
  };
}
export type Doll = ReturnType<typeof doll>;
