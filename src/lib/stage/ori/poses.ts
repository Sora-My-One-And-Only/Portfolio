import { mix, ramp } from '../maths';

type Spot = [number, number];
/** うさぎの姿勢。足の下が (0, 0)、頭のてっぺんが 1、右を向いている。hands は胸からの、feet は足の下からの位置（3 つめは、足の傾き） */
export interface Pose { hip: Spot; lean: number; head: Spot; nod: number; look: Spot; hands: [Spot, Spot]; feet: [[number, number, number], [number, number, number]]; /** 耳の開き方：後ろへ倒す角・翼のように広げる強さ */ ears: Spot; spin: number; blink: number }

const S = Math.sin, C = Math.cos;
export const stand = (t: number, look: Spot = [0.6, 0.2]): Pose => ({ hip: [0, 0.372 + 0.006 * S(t * 1.9)], lean: -0.03, head: [0.01, 0.008 * S(t * 1.9 - 0.5)], nod: 0.04 * S(t * 0.7), look, hands: [[-0.10 + 0.01 * S(t * 1.9), -0.22], [0.07 + 0.01 * S(t * 1.9 + 1), -0.23]], feet: [[-0.060, 0.030, 0], [0.048, 0.030, 0]], ears: [0.15 + 0.05 * S(t * 0.9), 0], spin: 0, blink: ramp(0.965, 0.98, (t * 0.23) % 1) * ramp(1, 0.985, (t * 0.23) % 1) });
export const crouch = (t: number): Pose => ({ ...stand(t), hip: [-0.05, 0.22], lean: 0.55, head: [0.05, -0.03], nod: 0.1, hands: [[-0.24, -0.10], [-0.18, -0.16]], feet: [[-0.08, 0.035, 0], [0.08, 0.035, 0]], ears: [0.7, 0] });
/** 走る。phase は、進んだ道のりに比例した、足の回り方（1 で 1 周） */
export function run(phase: number): Pose {
  const a = phase * Math.PI * 2, foot = (b: number): [number, number, number] => [0.23 * C(b), 0.05 + Math.max(0, 0.17 * S(b)), 0.7 * Math.max(0, S(b)) - 0.25 * Math.max(0, C(b))];
  return { hip: [0, 0.33 + 0.03 * S(a * 2 + 0.6)], lean: 0.42, head: [0.05, -0.01 + 0.012 * S(a * 2)], nod: -0.05, look: [0.9, 0.1], hands: [[0.17 * C(a) - 0.04, -0.12 + 0.05 * S(a)], [-0.17 * C(a) - 0.02, -0.12 - 0.05 * S(a)]], feet: [foot(a + Math.PI), foot(a)], ears: [1.15, 0], spin: 0, blink: 0 };
}
/** 跳ぶ。q：0 で踏み切り、1 で着地の手前 */
export function leap(q: number): Pose {
  const up = 1 - ramp(0.1, 0.75, q);
  return { hip: [0, 0.36], lean: mix(0.10, 0.42, up), head: [0.03, 0], nod: mix(-0.18, 0.12, up), look: [0.7, mix(-0.7, 0.6, up)], hands: [[mix(-0.20, -0.16, up), mix(0.02, -0.16, up)], [mix(0.20, 0.20, up), mix(0.10, 0.14, up)]], feet: [[mix(-0.06, -0.30, up), mix(0.10, 0.07, up), mix(0.1, 1.0, up)], [mix(0.15, 0.10, up), mix(0.06, 0.17, up), mix(-0.25, 0.5, up)]], ears: [mix(0.2, 1.1, up), 0], spin: 0, blink: 0 };
}
/** 耳を翼にして、滑る */
export const glide = (t: number): Pose => ({ hip: [-0.10, 0.42 + 0.01 * S(t * 2.3)], lean: 0.62, head: [0.04, 0.02], nod: -0.28 + 0.05 * S(t * 1.4), look: [0.8, -0.25], hands: [[-0.16, -0.18], [-0.05, -0.22]], feet: [[-0.42, 0.20 + 0.02 * S(t * 3), 1.2], [-0.33, 0.13 + 0.02 * S(t * 3 + 1), 1.0]], ears: [0.2, 1], spin: 0, blink: 0 });
/** まっすぐ落ちる・まっすぐ昇る（way：-1 なら頭から水へ、1 なら上へ） */
export const dive = (t: number, way: number): Pose => ({ hip: [0, 0.36], lean: 0.02, head: [0, 0.01], nod: 0, look: [0.15, 0.9 * way], hands: [[-0.07 - 0.02 * S(t * 5), way > 0 ? 0.30 : -0.23], [0.07, way > 0 ? 0.33 : -0.24]], feet: [[-0.05, 0.0, 1.3], [0.05, 0.02, 1.2]], ears: [0.0, 0], spin: way < 0 ? Math.PI : 0, blink: 0 });
export const sit = (t: number, look: Spot = [0.7, 0.4]): Pose => ({ hip: [0, 0.115 + 0.004 * S(t * 1.8)], lean: -0.10, head: [0.015, 0.006 * S(t * 1.8 - 0.4)], nod: 0.05 * S(t * 0.6) - 0.04, look, hands: [[-0.15, -0.16], [0.10, -0.17]], feet: [[0.20, 0.035 + 0.02 * S(t * 1.5), 0.2], [0.27, 0.02 + 0.02 * S(t * 1.5 + 1.2), 0.25]], ears: [0.3, 0.12], spin: 0, blink: stand(t).blink });
/** 両手で、上のものにつかまる。drift は、足の流れる向き（-1〜1） */
export const hang = (t: number, drift = 0): Pose => ({ hip: [-0.03 * drift, 0.36], lean: 0.10 * drift, head: [0.0, -0.01], nod: 0.06 * S(t * 2), look: [0.5, 0.6], hands: [[-0.05, 0.27], [0.06, 0.28]], feet: [[-0.10 - 0.16 * drift, 0.05 + 0.03 * S(t * 3.1), 0.8], [0.02 - 0.18 * drift, 0.03 + 0.03 * S(t * 3.1 + 1.4), 0.7]], ears: [0.35 + 0.5 * drift, 0], spin: 0, blink: 0 });
/** 両手で、大きなものを抱える */
export const hug = (t: number): Pose => ({ ...stand(t), hands: [[0.17, -0.10], [0.20, -0.14]], lean: -0.12, head: [-0.02, 0.015], look: [0.4, -0.5] });
export const reach = (t: number, to: Spot): Pose => ({ ...stand(t, [to[0] * 1.5, to[1] * 1.5]), hands: [[-0.10, -0.21], to], lean: 0.10 });

export function blend(a: Pose, b: Pose, k: number): Pose {
  if (k <= 0) return a; if (k >= 1) return b; const m = <T extends number[]>(x: T, y: T) => x.map((v, i) => mix(v, y[i], k)) as T;
  return { hip: m(a.hip, b.hip), lean: mix(a.lean, b.lean, k), head: m(a.head, b.head), nod: mix(a.nod, b.nod, k), look: m(a.look, b.look), hands: [m(a.hands[0], b.hands[0]), m(a.hands[1], b.hands[1])], feet: [m(a.feet[0], b.feet[0]), m(a.feet[1], b.feet[1])], ears: m(a.ears, b.ears), spin: mix(a.spin, b.spin, k), blink: mix(a.blink, b.blink, k) };
}
