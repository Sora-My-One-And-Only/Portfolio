import { compactGraphics } from '../../graphics';
import { BoxGeometry, Group, type Material, Mesh, SphereGeometry, Vector3 } from 'three';
import { part, weld } from '../forge';
import { clamp, mix, ramp } from '../maths';
import type { noodles } from './noodle';

/** 1 羽ぶんの、色と体つき（m）。long は脚、round は胴の太さと高さ、face は顔の半径、flop は耳の垂れぐあい */
export interface Coat { head: string; ear: string; body: string; leg: string; eye?: string; cross?: string; tie?: [string, string]; long: number; round: [number, number]; face: number; flop: number }
export const [RED, YELLOW, BLUE, GREEN, CREAM, INK] = ['#cf3b10', '#f6c235', '#3c6cb8', '#2f8f62', '#fff1dc', '#2a2626'];
/** はじめの赤い 1 羽が、標志のうさぎ。あとの 4 羽は、その友だち */
const lite = (typeof document === 'undefined' || compactGraphics());
export const COATS: Coat[] = [
  { head: RED, ear: CREAM, body: CREAM, leg: INK, tie: [BLUE, YELLOW], long: 0.56, round: [0.25, 0.30], face: 0.31, flop: 1 },
  { head: YELLOW, ear: RED, body: BLUE, leg: YELLOW, long: 0.88, round: [0.22, 0.36], face: 0.27, flop: 0.55 },
  { head: BLUE, ear: YELLOW, body: RED, leg: BLUE, long: 0.36, round: [0.34, 0.31], face: 0.32, flop: 1.15 },
  { head: GREEN, ear: INK, body: YELLOW, leg: RED, long: 0.62, round: [0.30, 0.27], face: 0.33, flop: 0.25 },
  { head: CREAM, ear: BLUE, body: INK, leg: RED, eye: INK, cross: CREAM, long: 0.70, round: [0.27, 0.40], face: 0.33, flop: 0.85 },
];
/** どこに立って、どちらを向いて、何を持って、どこを見るか。y は岩や頭の上に立つとき、hands は左右の耳の先を置く場所 */
export interface Want { x: number; z: number; y?: number; yaw: number; sit?: number; hands?: [Vector3 | null, Vector3 | null]; look?: Vector3 | null; haste?: number; joy?: number; lean?: number; blown?: Vector3 | null; /** 耳を、いつもの何倍まで伸ばして、届かせるか */ stretch?: number }

const turnTo = (a: number, b: number) => { let d = (b - a) % 6.28318; if (d > 3.14159) d -= 6.28318; if (d < -3.14159) d += 6.28318; return d; };
const [a, b, d, e, u] = Array.from({ length: 5 }, () => new Vector3()), UP = new Vector3(0, 1, 0);

function headOf({ face: r, head, eye = '#ffffff', cross = INK }: Coat) {
  const parts = [part(new SphereGeometry(r, lite ? 16 : 40, lite ? 11 : 28), head)];
  for (const s of [-1, 1]) {
    const [w, h] = [0.43 * s, 0.10], at = (k: number): [number, number, number] => [Math.sin(w) * Math.cos(h) * r * k, Math.sin(h) * r * k, Math.cos(w) * Math.cos(h) * r * k];
    parts.push(part(new SphereGeometry(r * 0.355, lite ? 11 : 28, lite ? 7 : 18), eye, { at: at(0.93), turn: [-h, w, 0], size: [1, 1, 0.34] }));
    for (const k of [-1, 1]) parts.push(part(new BoxGeometry(r * 0.43, r * 0.10, r * 0.05), cross, { at: at(1.045), turn: [-h, w, k * Math.PI / 4] }));
  }
  return weld(parts);
}
function bodyOf({ round: [rx, ry], body, tie }: Coat) {
  const parts = [part(new SphereGeometry(1, lite ? 14 : 36, lite ? 10 : 26), body, { size: [rx, ry, rx * 0.94] })];
  if (tie) { for (const s of [-1, 1]) parts.push(part(new SphereGeometry(1, lite ? 8 : 18, lite ? 6 : 14), tie[0], { at: [s * 0.115, ry * 0.86, rx * 0.80], turn: [0.35, s * 0.35, s * 0.18], size: [0.115, 0.078, 0.045] })); parts.push(part(new SphereGeometry(0.046, lite ? 8 : 16, lite ? 6 : 12), tie[1], { at: [0, ry * 0.86, rx * 0.92] })); }
  return weld(parts);
}

/** 1 羽。立つ場所と、耳を置く場所を渡すと、歩いて行って、そうする。耳と脚は、骨の点を、ばねでつないだだけなので、止まるたびに、少し行きすぎて揺れる */
export function pal(coat: Coat, n: number, limbs: ReturnType<typeof noodles>, paint: Material) {
  const { long, round: [, ry], face: r, flop } = coat, [root, joint] = [new Group(), new Group()], body = new Mesh(bodyOf(coat), paint), head = new Mesh(headOf(coat), paint);
  root.rotation.order = joint.rotation.order = 'YXZ'; body.position.y = ry * 0.78; joint.position.y = ry * 1.62; head.position.y = r * 0.74; body.castShadow = head.castShadow = body.receiveShadow = head.receiveShadow = true; joint.add(head); root.add(body, joint);
  [coat.ear, coat.ear, coat.leg, coat.leg].forEach((color, k) => limbs.tint(n * 4 + k, color));
  const at = new Vector3(), v = new Vector3(), crown = new Vector3(), eyes = new Vector3(), way = new Vector3(0, 0, 1), size = r * 3.7;
  const ears = [-1, 1].map(s => ({ s, w: 0, goal: new Vector3(), set: new Vector3(), rest: ([[0.30, 0.86, -0.05], [mix(0.42, 0.58, flop), mix(1.95, 2.05, flop), -0.16], [mix(0.55, 1.18, flop), mix(2.95, 2.80, flop), -0.10], [mix(0.62, 1.90, flop), mix(3.85, 2.42, flop), 0.05], [mix(0.60, 2.12, flop), mix(4.55, 1.48, flop), 0.20]] as const).map(([x, y, z]) => new Vector3(x * s * r, y * r, z * r)), node: Array.from({ length: 5 }, () => new Vector3()), speed: Array.from({ length: 5 }, () => new Vector3()) }));
  const legs = [-1, 1].map(s => ({ s, points: Array.from({ length: 4 }, () => new Vector3()) }));
  let [yaw, y, phase, sit, turned, raised, lean, first, idle] = [0, 0, n * 0.37, 0, 0, 0, 0, true, n * 1.7];

  return {
    root, at, crown, eyes, size,
    get speed() { return Math.hypot(v.x, v.z); },
    /** 走って来るまえに、画面の外へ置き直す */
    jump(x: number, z: number, floor: number) { at.set(x, floor, z); y = floor; v.set(0, 0, 0); first = true; },
    tick(dt: number, time: number, want: Want, floor: (x: number, z: number) => number) {
      // 歩く
      a.set(want.x - at.x, 0, want.z - at.z); const far = a.length(), goal = far < 0.015 ? 0 : Math.min(want.haste ?? (far > 6 ? 8.5 : far > 2.4 ? 5.4 : 2.5), far * (want.haste ? 14 : 3.6));
      if (far > 1e-4) a.multiplyScalar(goal / far); v.x += (a.x - v.x) * (1 - Math.exp(-dt * (want.haste ? 26 : 8))); v.z += (a.z - v.z) * (1 - Math.exp(-dt * (want.haste ? 26 : 8))); at.x += v.x * dt; at.z += v.z * dt;
      const pace = Math.hypot(v.x, v.z), w = ramp(0.12, 1.1, pace); if (pace > 0.3) way.set(v.x / pace, 0, v.z / pace);
      const face = pace > 0.8 && !want.haste ? Math.atan2(v.x, v.z) : want.yaw; yaw = first ? face : yaw + turnTo(yaw, face) * (1 - Math.exp(-dt * (pace > 0.8 ? 9 : 5)));
      const under = want.y !== undefined && far < 0.9 ? want.y : floor(at.x, at.z), joy = (want.joy ?? 0) * Math.abs(Math.sin(time * 5.6 + n)) * 0.20; y = first ? under : y + (under - y) * (1 - Math.exp(-dt * 11)); at.y = y; sit += ((want.sit ?? 0) * (1 - w) - sit) * (first ? 1 : 1 - Math.exp(-dt * 7));
      const stride = 0.34 + long * 0.55 + pace * 0.12; phase += pace * dt / stride; idle += dt;
      // 体：歩くたびに、前へ倒れかけて、足で受けとめる
      const swing = Math.sin(phase * Math.PI * 2), bob = -Math.cos(phase * Math.PI * 4) * (0.022 + 0.010 * pace) * w, breath = Math.sin(idle * 1.9 + n) * 0.006 * (1 - w), stand = mix(long * (0.96 - 0.07 * w), 0.15, sit) + bob + breath + joy; lean += ((want.lean ?? 0) + Math.min(0.42, pace * 0.062) * (want.haste ? 0.5 : 1) - lean) * (first ? 1 : 1 - Math.exp(-dt * 8));
      root.position.set(at.x, y + stand, at.z); root.rotation.set(lean, yaw, swing * 0.10 * w + Math.sin(idle * 0.8 + n * 2) * 0.022 * (1 - w)); root.updateMatrixWorld(true);
      // 顔：見る所へ向ける。首は、横へ 80 度まで
      joint.getWorldPosition(eyes); eyes.y += r * 0.74; let [side, up] = [Math.sin(idle * 0.43 + n * 1.9) * 0.28 * (1 - w), 0.02]; if (want.look) { b.copy(want.look).sub(eyes); side = clamp(turnTo(yaw, Math.atan2(b.x, b.z)), -1.35, 1.35); up = clamp(Math.atan2(b.y, Math.hypot(b.x, b.z)), -0.7, 0.8); }
      const quick = first ? 1 : 1 - Math.exp(-dt * 6.5); turned += (side - turned) * quick; raised += (up - raised) * quick; joint.rotation.set(-raised - lean * 0.8, turned, -swing * 0.07 * w + Math.sin(idle * 0.6 + n) * 0.05); joint.updateMatrixWorld(true); crown.set(0, r * 0.98, 0); head.localToWorld(crown);
      // 耳：ふだんは垂れて揺れ、行き先があれば、そこまで伸びる
      ears.forEach((one, k) => {
        const from = head.localToWorld(a.copy(one.rest[0])), wish = want.hands?.[k] ?? null, hand = wish && wish.distanceTo(from) < size * (want.stretch ?? 1.45) ? wish : null; one.w += (+!!hand - one.w) * (first ? 1 : 1 - Math.exp(-dt * (hand ? 9 : 5))); if (hand) one.goal.copy(hand);
        const reach = b.copy(one.goal).sub(from).length(), slack = Math.sqrt(Math.max(0, size * size - reach * reach)) * 0.42; d.set(one.s * 0.5, 1, 0).applyQuaternion(root.quaternion).normalize();
        for (let i = 0; i < 5; i++) {
          const goal2 = head.localToWorld(e.copy(one.rest[i])); if (want.blown && i) goal2.addScaledVector(want.blown, i * i * 0.05);
          if (one.w > 0.004) { const q = i / 4, p = 1 - q; u.copy(from).multiplyScalar(p * p * p).addScaledVector(from, 3 * p * p * q).addScaledVector(d, 3 * p * p * q * (reach * 0.22 + slack * 0.75)).addScaledVector(one.goal, 3 * p * q * q).addScaledVector(d, 3 * p * q * q * slack * 0.75).addScaledVector(b, -3 * p * q * q * 0.26).addScaledVector(one.goal, q * q * q); goal2.lerp(u, one.w); }
          const node = one.node[i], speed = one.speed[i]; if (first || !i) { node.copy(goal2); speed.set(0, 0, 0); continue; }
          const tight = mix([0, 210, 150, 105, 78][i], 330, one.w), calm = mix([0, 15, 12, 9.5, 8][i], 26, one.w); for (let q = 0; q < 2; q++) { speed.addScaledVector(u.copy(goal2).sub(node), tight * dt / 2).multiplyScalar(Math.max(0, 1 - calm * dt / 2)); node.addScaledVector(speed, dt / 2); }
          if (i === 4 && one.w > 0.5) node.lerp(goal2, ramp(0.5, 0.98, one.w));
        }
        limbs.set(n * 4 + k, one.node, [0.052, 0.076, 0.094, 0.100, 0.082].map(q => q * (0.72 + r)));
      });
      // 脚：進んだ長さの分だけ、足を替える。座ったら、ぶらぶらさせる
      legs.forEach(({ s, points: [hip, knee, ankle, toe] }, k) => {
        hip.set(s * coat.round[0] * 0.42, 0.03, 0); root.localToWorld(hip); const q = (phase + k * 0.5) % 1, step = q < 0.44 ? (q / 0.44) ** 2 * (3 - 2 * q / 0.44) - 0.5 : 0.5 - (q - 0.44) / 0.56, rise = q < 0.44 ? Math.sin(q / 0.44 * Math.PI) * (0.09 + 0.045 * pace) * w : 0;
        u.set(Math.sin(yaw), 0, Math.cos(yaw)); const [fx, fz] = [u.x, u.z], [rx, rz] = [fz, -fx], tap = n === 0 && k === 1 && w < 0.05 && sit < 0.1 ? Math.max(0, Math.sin(idle * 7)) * 0.05 * +(idle % 7 < 1.8) : 0;
        ankle.set(at.x + way.x * step * stride * w * 1.5 - rx * s * -coat.round[0] * 0.52, y + 0.075 + rise + joy, at.z + way.z * step * stride * w * 1.5 - rz * s * -coat.round[0] * 0.52); if (sit > 0.01) { const kick = Math.sin(idle * 1.7 + k * 2.2 + n) * 0.10; e.set(at.x + fx * (0.54 + kick) + rx * s * 0.12, y + 0.10 - long * 0.62, at.z + fz * (0.54 + kick) + rz * s * 0.12); ankle.lerp(e, sit); }
        toe.copy(ankle).add(e.set(fx * 0.165, -0.018 + tap + rise * 0.3, fz * 0.165)); const slack = Math.sqrt(Math.max(0, long * long - hip.distanceToSquared(ankle))) * 0.55; knee.lerpVectors(hip, ankle, 0.5).add(e.set(fx * slack, 0, fz * slack)); if (sit > 0.01) knee.add(e.set(fx * 0.14, 0.12, fz * 0.14).multiplyScalar(sit));
        limbs.set(n * 4 + 2 + k, [hip, knee, ankle, toe], [0.050, 0.052, 0.056, 0.082]);
      });
      first = false;
    },
  };
}
export type Pal = ReturnType<typeof pal>;
/** 上へ、少し外へ：耳を振るときの、耳の先の場所 */
export const waving = (one: Pal, s: number, yaw: number, time: number, to: Vector3) => { const q = Math.sin(time * 7.2) * 0.46; return to.copy(one.eyes).addScaledVector(UP, one.size * 0.93).add(new Vector3(Math.cos(yaw) * (s * 0.34 + q), 0, -Math.sin(yaw) * (s * 0.34 + q))); };
